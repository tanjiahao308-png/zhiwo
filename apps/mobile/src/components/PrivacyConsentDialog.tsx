import React from 'react';
import { Paragraph, Portal, Dialog, Button } from 'react-native-paper';
import { usePrivacyStore } from '@/stores/privacyStore';

export function PrivacyConsentDialog(): React.JSX.Element {
  const accepted = usePrivacyStore((state) => state.accepted);
  const hydrated = usePrivacyStore((state) => state.hydrated);
  const accept = usePrivacyStore((state) => state.accept);

  return (
    <Portal>
      <Dialog visible={hydrated && !accepted} dismissable={false}>
        <Dialog.Title>隐私保护</Dialog.Title>
        <Dialog.Content>
          <Paragraph>
            知我会在本地加密保存日程数据。语音数据仅用于转写和结构化解析，不会永久保存；同意后才会申请麦克风、通知和日历权限。
          </Paragraph>
        </Dialog.Content>
        <Dialog.Actions>
          <Button mode="contained" onPress={() => void accept()}>
            同意并继续
          </Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
}
