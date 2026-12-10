import { Text, type TextProps } from "react-native";

/** Label bagian kecil berwarna redup, kalimat normal (bukan kapital). */
export function SectionLabel({ children, className = "", ...props }: TextProps & { className?: string }) {
  return (
    <Text
      className={`mb-2.5 mt-7 px-1 text-[13px] font-semibold text-light-muted dark:text-dark-muted ${className}`}
      {...props}
    >
      {children}
    </Text>
  );
}
