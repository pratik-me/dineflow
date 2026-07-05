const theme_init = () => {
    try {
        var storageKey = "medflow-theme";
        var defaultTheme = "system";
        var theme = localStorage.getItem(storageKey) || defaultTheme;
        var supportDarkMode = window.matchMedia("(prefers-color-scheme: dark)").matches;

        var root = document.documentElement;
        root.classList.remove("light", "dark");

        if (theme === "dark" || (theme === "system" && supportDarkMode)) {
            root.classList.add("dark");
        } else {
            root.classList.add("light");
        }
    } catch (e) {
        console.error("Theme initialization failed", e);
    }
};

theme_init();