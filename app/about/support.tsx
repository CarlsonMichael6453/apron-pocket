import { router } from "expo-router";
import { SUPPORT_PAGE } from "../../src/legal/pages";
import { Button } from "../../src/ui/components";
import { LegalScreen } from "../../src/ui/LegalScreen";

export default function SupportScreen() {
  return (
    <LegalScreen page={SUPPORT_PAGE}>
      <Button label="Send feedback" onPress={() => router.push("/feedback")} />
      <Button label="Report a bug" kind="secondary" onPress={() => router.push("/feedback?kind=bug")} />
      <Button label="Privacy policy" kind="secondary" onPress={() => router.push("/about/privacy")} />
    </LegalScreen>
  );
}
