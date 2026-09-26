const User = require('../Models/User');
const ActivityLog = require('../Models/ActivityLog');
const { setAuthCookie, clearAuthCookie } = require('../Utils/cookies');
const { sendMail } = require('../Utils/mailer');
const { verificationEmail } = require('../Utils/emailTemplates');
const crypto = require('crypto');

const logger = require('../Utils/logger');
// @desc    Update user profile (name, email)
// @route   PUT /api/user/profile
// @access  Private
const updateProfile = async (req, res) => {
    try {
        const { name, email } = req.body;
        
        if (!name || !email) {
            return res.status(400).json({ success: false, message: 'Name and email are required' });
        }

        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        // Check if email is being changed and if new email exists
        if (email !== user.email) {
            const emailExists = await User.findOne({ email });
            if (emailExists) {
                return res.status(400).json({ success: false, message: 'Email already in use' });
            }
        }

        // Email is part of the token identity — changing it invalidates all
        // previously issued tokens (including this device's, re-issued below)
        if (email !== user.email) {
            user.tokenVersion += 1;
        }

        user.name = name;
        user.email = email;
        await user.save();

        // Re-issue the session cookie so the current device stays logged in
        // with the new token version; every OTHER device is now logged out
        setAuthCookie(res, user.generateToken());

        // Log activity
        await ActivityLog.create({
            user: user._id,
            userEmail: user.email,
            action: 'profile_updated',
            ip: req.ip || req.connection.remoteAddress
        });

        res.status(200).json({
            success: true,
            message: 'Profile updated successfully',
            data: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        logger.error({ err: error }, 'Update profile error');
        res.status(500).json({ success: false, message: 'Server error while updating profile' });
    }
};

// @desc    Update user password
// @route   PUT /api/user/password
// @access  Private
const updatePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({ success: false, message: 'Current and new password are required' });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({ success: false, message: 'New password must be at least 6 characters' });
        }

        // Need to explicitly select password since it has select: false in schema
        const user = await User.findById(req.user.id).select('+password');
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        // Verify current password
        const isMatch = await user.comparePassword(currentPassword);
        if (!isMatch) {
            return res.status(400).json({ success: false, message: 'Incorrect current password' });
        }

        // Save new password (hashing is handled by pre-save middleware)
        user.password = newPassword;
        // Invalidate every existing session (other devices). The current
        // device gets a fresh token below so it isn't logged out.
        user.tokenVersion += 1;
        await user.save();

        // Issue a fresh session for the current device with the new version
        setAuthCookie(res, user.generateToken());

        // Log activity
        await ActivityLog.create({
            user: user._id,
            userEmail: user.email,
            action: 'password_changed',
            ip: req.ip || req.connection.remoteAddress
        });

        res.status(200).json({
            success: true,
            message: 'Password updated successfully'
        });
    } catch (error) {
        logger.error({ err: error }, 'Update password error');
        res.status(500).json({ success: false, message: 'Server error while updating password' });
    }
};

// @desc    Log out from ALL devices (bump tokenVersion, clear cookie)
// @route   POST /api/user/logout-all
// @access  Private
const logoutAll = async (req, res) => {
    try {
        req.user.tokenVersion += 1;
        await req.user.save();

        clearAuthCookie(res);

        await ActivityLog.create({
            user: req.user._id,
            userEmail: req.user.email,
            action: 'logout_all',
            ip: req.ip || req.connection.remoteAddress
        });

        res.status(200).json({ success: true, message: 'Logged out from all devices' });
    } catch (error) {
        logger.error({ err: error }, 'Logout all error');
        res.status(500).json({ success: false, message: 'Server error while logging out' });
    }
};

// @desc    Resend the email verification link (for logged-in, unverified users)
// @route   POST /api/user/resend-verification
// @access  Private
const resendVerification = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('+emailVerifyToken +emailVerifyExpires');
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        if (user.isVerified) {
            return res.status(400).json({ success: false, message: 'Email is already verified' });
        }

        // Don't spam: if an unexpired token exists, tell them to check inbox
        if (user.emailVerifyToken && user.emailVerifyExpires && user.emailVerifyExpires > Date.now()) {
            const minutesLeft = Math.ceil((user.emailVerifyExpires - Date.now()) / (60 * 1000));
            return res.status(429).json({
                success: false,
                message: `A verification link was already sent. It expires in ${minutesLeft} minutes — check your inbox.`
            });
        }

        const rawToken = crypto.randomBytes(32).toString('hex');
        user.emailVerifyToken = crypto.createHash('sha256').update(rawToken).digest('hex');
        user.emailVerifyExpires = Date.now() + 24 * 60 * 60 * 1000;
        await user.save();

        const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
        const mail = verificationEmail({ name: user.name, verifyUrl: `${clientUrl}/verify-email?token=${rawToken}` });
        await sendMail({ to: user.email, subject: mail.subject, text: mail.text, html: mail.html });

        res.status(200).json({ success: true, message: 'Verification link sent — please check your inbox.' });
    } catch (error) {
        logger.error({ err: error }, 'Resend verification failed');
        res.status(500).json({ success: false, message: 'Failed to send verification email' });
    }
};

module.exports = {
    updateProfile,
    updatePassword,
    logoutAll,
    resendVerification
};

