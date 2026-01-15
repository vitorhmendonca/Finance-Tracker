import { ThemeProvider } from "@/components/theme/ThemeProvider";

export default function App({ children }) {
    return (
        <ThemeProvider>
            {children}
        </ThemeProvider>
    );
}