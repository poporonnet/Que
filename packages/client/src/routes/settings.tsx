import { createFileRoute } from "@tanstack/react-router";
import { Setting } from "#/features/setting/components/Setting";

export const Route = createFileRoute("/settings")({
  component: SettingPage,
});

function SettingPage() {
  // TODO: ログイン中のアカウントを取得する
  const account = { name: "popolphin" };

  return <Setting accountName={account.name} />;
}
