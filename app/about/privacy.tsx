import { router } from "expo-router";
import { PRIVACY_PAGE } from "../../src/legal/pages";
import { Button } from "../../src/ui/components";
import { LegalScreen } from "../../src/ui/LegalScreen";

export default function PrivacyScreen() {
  return (
    <LegalScreen page={PRIVACY_PAGE}>
      <Button label="Help and support" kind="secondary" onPress={() => router.push("/about/support")} />
    </LegalScreen>
  );
}
