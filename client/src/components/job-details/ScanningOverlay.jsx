import { motion } from 'framer-motion';

const ScanningOverlay = () => (
    <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-knotic-bg/85 backdrop-blur-[2px]"
    >
        <div className="w-7 h-7 rounded-full border-2 border-knotic-border border-t-knotic-muted animate-spin" />
        <motion.p
            animate={{ opacity: [0.45, 1, 0.45] }}
            transition={{ duration: 1.6, repeat: Infinity }}
            className="mt-5 eyebrow"
        >
            Analyzing resume match…
        </motion.p>
    </motion.div>
);

export default ScanningOverlay;
