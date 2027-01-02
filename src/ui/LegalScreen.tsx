import type { ReactNode } from "react";
import { View } from "react-native";
import type { LegalPage } from "../legal/pages";
import { Screen } from "./components";
import { Text } from "./text";
import { useTheme } from "./theme";

/** The privacy policy or the support page, as a screen of the app. The words live in src/legal/pages.ts. */
export function LegalScreen({ page, children }: { page: LegalPage; children?: ReactNode }) {
  const { palette } = useTheme();
  return (
    <Screen withHeader>
      <Text accessibilityRole="header" style={{ color: palette.text, fontSize: 26, fontWeight: "800" }}>
        {page.title}
      </Text>
      <Text style={{ color: palette.muted, fontSize: 14 }}>{page.updated}</Text>
      <Text style={{ color: palette.text, fontSize: 16, lineHeight: 23 }}>{page.intro}</Text>
      {page.sections.map((section) => (
        <View key={section.heading} style={{ gap: 6 }}>
          <Text accessibilityRole="header" style={{ color: palette.text, fontSize: 18, fontWeight: "800" }}>
            {section.heading}
          </Text>
          {section.body.map((text) => (
            <Text key={text} selectable style={{ color: palette.text, fontSize: 16, lineHeight: 23 }}>
              {text}
            </Text>
          ))}
        </View>
      ))}
      {children}
    </Screen>
  );
}
