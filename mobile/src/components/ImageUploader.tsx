import React, { useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { launchImageLibrary, Asset } from 'react-native-image-picker';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { uploadService } from '../services/uploadService';
import { getErrorMessage } from '../services/api';
import { COLORS, RADIUS } from '../theme';
import { ProgressBar } from './ProgressBar';
import { Input } from './Input';
import { Button } from './Button';

interface ImageUploaderProps {
  label?: string;
  value?: string;
  localPreviewUri?: string;
  onChangeUrl: (url: string) => void;
  uploadType?: 'profile' | 'project' | 'general';
  shape?: 'circle' | 'card';
  helperText?: string;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  label = 'Image',
  value = '',
  localPreviewUri = '',
  onChangeUrl,
  uploadType = 'project',
  shape = 'card',
  helperText,
}) => {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [localUri, setLocalUri] = useState(localPreviewUri);
  const [statusMsg, setStatusMsg] = useState('');
  const [statusIsWarning, setStatusIsWarning] = useState(false);
  const [pendingAsset, setPendingAsset] = useState<Asset | null>(null);

  const uploadAsset = async (asset: Asset) => {
    setUploading(true);
    setProgress(0);
    setStatusMsg('');
    try {
      const url = await uploadService.uploadImage(
        { uri: asset.uri || '', type: asset.type, fileName: asset.fileName },
        uploadType,
        (pct) => setProgress(pct)
      );
      onChangeUrl(url);
      setLocalUri('');
      setStatusIsWarning(false);
      setStatusMsg('Uploaded successfully to Cloudinary.');
    } catch (err) {
      const msg = getErrorMessage(err);
      setStatusIsWarning(true);
      setStatusMsg(
        `${msg}\nYour picked image is shown as a local preview on this device. To display it publicly on your website right now, paste a hosted image URL (https://...) below, or configure Cloudinary keys on the server and tap Retry Upload.`
      );
    } finally {
      setUploading(false);
    }
  };

  const pickImage = async () => {
    try {
      const result = await launchImageLibrary({
        mediaType: 'photo',
        selectionLimit: 1,
        quality: 0.9,
        maxWidth: 1600,
        maxHeight: 1600,
      });
      if (result.didCancel) return;
      if (result.errorMessage) {
        setStatusIsWarning(true);
        setStatusMsg(result.errorMessage);
        return;
      }
      const asset = result.assets?.[0];
      if (asset?.uri) {
        setPendingAsset(asset);
        setLocalUri(asset.uri);
        await uploadAsset(asset);
      }
    } catch (err) {
      setStatusIsWarning(true);
      setStatusMsg(getErrorMessage(err, 'Could not pick image.'));
    }
  };

  const previewSource = localUri ? { uri: localUri } : value ? { uri: value } : null;

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.row}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={pickImage}
          style={[styles.previewBox, shape === 'circle' && styles.circleBox]}
        >
          {previewSource ? (
            <Image source={previewSource} style={StyleSheet.absoluteFill} resizeMode="cover" />
          ) : (
            <View style={styles.placeholder}>
              <Ionicons name={shape === 'circle' ? 'person-outline' : 'image-outline'} size={28} color={COLORS.primary} />
            </View>
          )}
        </TouchableOpacity>

        <View style={styles.actionsCol}>
          <Button title={previewSource ? 'Change Photo' : 'Choose from Gallery'} onPress={pickImage} size="sm" variant="secondary" icon="image-outline" loading={uploading} />
          {localUri && !uploading ? (
            <Button title="Retry Upload" onPress={() => pendingAsset && uploadAsset(pendingAsset)} size="sm" variant="outline" icon="cloud-upload-outline" style={{ marginTop: 8 }} />
          ) : null}
          {previewSource ? (
            <TouchableOpacity
              onPress={() => {
                onChangeUrl('');
                setLocalUri('');
                setStatusMsg('');
              }}
              style={{ marginTop: 8, alignSelf: 'flex-start' }}
            >
              <Text style={styles.removeText}>Remove image</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {uploading ? (
        <View style={{ marginTop: 10 }}>
          <Text style={styles.uploadingText}>Uploading… {progress}%</Text>
          <ProgressBar progress={progress} />
        </View>
      ) : null}

      {statusMsg ? (
        <View style={[styles.statusBox, statusIsWarning ? styles.warnBox : styles.okBox]}>
          <Text style={[styles.statusText, statusIsWarning && { color: '#92400E' }]}>{statusMsg}</Text>
        </View>
      ) : null}

      <View style={{ marginTop: 10 }}>
        <Input
          label="Or paste image URL"
          value={localUri && !value ? '' : value}
          onChangeText={(t) => {
            onChangeUrl(t);
            if (t.trim()) setLocalUri('');
          }}
          placeholder="https://res.cloudinary.com/… or https://images…"
          autoCapitalize="none"
          keyboardType="url"
          leftIcon="link-outline"
          helperText={helperText}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginBottom: 12 },
  label: { fontSize: 13.5, fontWeight: '600', color: COLORS.text, marginBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center' },
  previewBox: {
    width: 92,
    height: 76,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primaryLight,
    overflow: 'hidden',
    marginRight: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  circleBox: { width: 84, height: 84, borderRadius: 42 },
  placeholder: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  actionsCol: { flex: 1 },
  removeText: { color: COLORS.danger, fontSize: 12.5, fontWeight: '600' },
  uploadingText: { fontSize: 12, color: COLORS.textSecondary, marginBottom: 5 },
  statusBox: { marginTop: 10, padding: 11, borderRadius: RADIUS.md },
  warnBox: { backgroundColor: COLORS.warningLight },
  okBox: { backgroundColor: COLORS.successLight },
  statusText: { fontSize: 12, color: COLORS.success, lineHeight: 17 },
});
