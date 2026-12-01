import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';

const GradientButton = ({ children, onClick, type = 'button', className = '', disabled = false }) => {
    const buttonRef = useRef(null);
    const [position, setPosition] = useState({ x: 0, y: 0 });

    const handleMouseMove = (e) => {
        if (!buttonRef.current || disabled) return;
        const rect = buttonRef.current.getBoundingClientRect();
        // Calculate distance from center - 30% magnetic pull
        const x = (e.clientX - rect.left - rect.width / 2) * 0.3;
        const y = (e.clientY - rect.top - rect.height / 2) * 0.3;
        setPosition({ x, y });
    };

    const handleMouseLeave = () => {
        setPosition({ x: 0, y: 0 });
    };

    return (
        <motion.button
            ref={buttonRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            animate={{ x: position.x, y: position.y }}
            transition={{ type: "spring", stiffness: 150, damping: 15, mass: 0.1 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.96 }}
            type={type}
            onClick={onClick}
            disabled={disabled}
            className={`w-full py-3 px-6 rounded-xl text-white font-bold bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-accent)] shadow-[0_4px_14px_0_rgba(115,83,246,0.39)] hover:shadow-[0_6px_20px_rgba(115,83,246,0.23)] hover:bg-[rgba(115,83,246,0.9)] transition-colors disabled:opacity-50 relative overflow-hidden group ${className}`}
        >
            {/* Inner Glare Effect */}
            <div className="absolute top-0 left-0 w-full h-full bg-white/20 opacity-0 group-hover:opacity-100 transform -skew-x-12 translate-x-[-100%] group-hover:translate-x-[100%] transition-all duration-700 ease-in-out"></div>
            <span className="relative z-10 flex justify-center items-center gap-2">{children}</span>
        </motion.button>
    );
};

export default GradientButton;
