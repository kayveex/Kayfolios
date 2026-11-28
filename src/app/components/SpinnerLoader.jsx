const SpinnerLoader = ({ label = "Loading..." }) => {
    return (
        <div
            role="status"
            aria-live="polite"
            aria-label={label}
            className="min-h-screen bg-background text-primaryWhite flex flex-col items-center justify-center gap-4 px-6"
        >
            <div className="w-10 h-10 rounded-full border-4 border-primaryWhite/20 border-t-primaryYellow animate-spin" />
            <span className="text-xs sm:text-sm text-secondaryWhite font-mono">
                {label}
            </span>
        </div>
    );
};

export default SpinnerLoader;
