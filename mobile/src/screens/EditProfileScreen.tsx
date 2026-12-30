import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { COLORS } from '../theme';
import { Header } from '../components/Header';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { ImageUploader } from '../components/ImageUploader';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { userService } from '../services/userService';
import { getErrorMessage } from '../services/api';
import { isValidEmail, isValidUrl } from '../utils/validation';

type Props = NativeStackScreenProps<RootStackParamList, 'EditProfile'>;

export const EditProfileScreen: React.FC<Props> = ({ navigation }) => {
  const { user, updateLocalUser, apiBaseUrl } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [profileImage, setProfileImage] = useState(user?.profileImage || '');
  const [errors, setErrors] = useState<{ name?: string; email?: string; image?: string; general?: string }>({});
  const [loading, setLoading] = useState(false);

  const save = async () => {
    const next: typeof errors = {};
    if (name.trim().length < 2) next.name = 'Name must be at least 2 characters.';
    if (!isValidEmail(email)) next.email = 'Enter a valid email address.';
    if (profileImage.trim() && !/^https?:\/\//i.test(profileImage.trim()) && !isValidUrl(profileImage)) {
      next.image = 'Enter a valid http(s) image URL or leave blank.';
    }
    if (Object.keys(next).length) {
      setErrors(next);
      return;
    }
    setErrors({});
    setLoading(true);
    try {
      const updated = await userService.updateProfile({
        name: name.trim(),
        email: email.trim(),
        bio: bio.trim(),
        profileImage: profileImage.trim(),
      });
      updateLocalUser(updated);
      showToast('Profile updated successfully.', 'success');
      navigation.goBack();
    } catch (err) {
      setErrors({ general: getErrorMessage(err, 'Could not update profile.') });
    } finally {
      setLoading(false);
    }
  };

  const resolvedImage = profileImage.startsWith('/') ? `${apiBaseUrl.replace(/\/api$/, '')}${profileImage}` : profileImage;

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <Header title="Edit Profile" onBack={() => navigation.goBack()} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <ImageUploader
            label="Profile Picture"
            value={resolvedImage}
            onChangeUrl={(url) => {
              setProfileImage(url);
              setErrors((e) => ({ ...e, image: undefined }));
            }}
            uploadType="profile"
            shape="circle"
            helperText="Uploads go to Cloudinary. If Cloudinary isn't configured yet, use any hosted https:// image URL."
          />
          {errors.image ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{errors.image}</Text>
            </View>
          ) : null}

          <Input
            label="Full Name"
            value={name}
            onChangeText={(t) => {
              setName(t);
              setErrors((e) => ({ ...e, name: undefined }));
            }}
            leftIcon="person-outline"
            placeholder="Your full name"
            error={errors.name}
          />
          <Input
            label="Email Address"
            value={email}
            onChangeText={(t) => {
              setEmail(t);
              setErrors((e) => ({ ...e, email: undefined }));
            }}
            leftIcon="mail-outline"
            keyboardType="email-address"
            autoCapitalize="none"
            placeholder="you@example.com"
            error={errors.email}
          />
          <Input
            label="Short Bio"
            optional
            value={bio}
            onChangeText={setBio}
            multiline
            numberOfLines={4}
            maxLength={500}
            placeholder="Tell recruiters and clients a little about yourself (max 500 characters)"
            helperText={`${bio.length}/500 characters`}
          />

          {errors.general ? (
            <View style={[styles.errorBox, { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}>
              <Text style={[styles.errorText, { flex: 1 }]}>{errors.general}</Text>
              <Button title="Dismiss" onPress={() => setErrors((e) => ({ ...e, general: undefined }))} variant="ghost" size="sm" />
            </View>
          ) : null}

          <Button title="Save Changes" onPress={save} loading={loading} size="lg" fullWidth icon="checkmark-circle-outline" style={{ marginTop: 8 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 40 },
  errorBox: { backgroundColor: COLORS.dangerLight, padding: 12, borderRadius: 12, marginBottom: 14 },
  errorText: { color: COLORS.danger, fontSize: 13, lineHeight: 19 },
});
