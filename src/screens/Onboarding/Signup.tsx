import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  Image,
  ScrollView,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';

export default function Signup({ navigation, route }: any) {
  const { signup } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Get preferred role from navigation params
  const preferredRole = route?.params?.preferredRole;

  const handleSignup = async () => {
    setError(null);
    setLoading(true);
    try {
      await signup({ name, email, phone, password, agreedToTerms: agreed });
      navigation.navigate('Login');
    } catch (e: any) {
      setError(e?.message || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSocialSignup = (provider: string) => {
    console.log(`${provider} signup pressed`);
    // For now, navigate to role selection
    navigation.navigate('PickRole');
  };

  const handleLogin = () => {
    navigation.navigate('Login', { preferredRole });
  };

  const handleSkip = () => {
    navigation.navigate('PickRole');
  };

  const isFormValid = name && email && phone && password && confirmPassword && agreed;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#F97316" />
      
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.card}>
          <View style={styles.header}>
            <Pressable 
              style={({ pressed }) => [
                styles.skipButton,
                pressed && styles.skipButtonPressed
              ]} 
              onPress={handleSkip}
            >
              <Text style={styles.skipButtonText}>Skip Now</Text>
            </Pressable>
          </View>

          <Text style={styles.title}>Sign up</Text>

          <View style={styles.form}>
            {!!error && <Text style={styles.errorText}>{error}</Text>}

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Full Name:</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter your full name"
                placeholderTextColor="#9CA3AF"
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email Address:</Text>
              <TextInput
                style={styles.input}
                placeholder="example@email.com"
                placeholderTextColor="#9CA3AF"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Phone Number:</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter your phone number"
                placeholderTextColor="#9CA3AF"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Password:</Text>
              <View style={styles.passwordContainer}>
                <TextInput
                  style={styles.input}
                  placeholder="Create a secure password"
                  placeholderTextColor="#9CA3AF"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                />
                <Pressable
                  style={styles.eyeIcon}
                  onPress={() => setShowPassword(!showPassword)}
                >
                  <Text style={styles.eyeIconText}>
                    {showPassword ? '👁️' : '👁️‍🗨️'}
                  </Text>
                </Pressable>
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Confirm Password:</Text>
              <View style={styles.passwordContainer}>
                <TextInput
                  style={styles.input}
                  placeholder="Confirm your password"
                  placeholderTextColor="#9CA3AF"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry={!showConfirmPassword}
                />
                <Pressable
                  style={styles.eyeIcon}
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  <Text style={styles.eyeIconText}>
                    {showConfirmPassword ? '👁️' : '👁️‍🗨️'}
                  </Text>
                </Pressable>
              </View>
            </View>

            <View style={styles.termsContainer}>
              <Pressable
                style={styles.checkbox}
                onPress={() => setAgreed(!agreed)}
              >
                <View style={[styles.checkboxInner, agreed && styles.checkboxChecked]}>
                  {agreed && <Text style={styles.checkmark}>✓</Text>}
                </View>
              </Pressable>
              <Text style={styles.termsText}>
                I agree to the{' '}
                <Text style={styles.termsLink}>Terms of Service</Text> and{' '}
                <Text style={styles.termsLink}>Privacy Policy</Text>
              </Text>
            </View>

            <Pressable
              style={({ pressed }) => [
                styles.signupButton, 
                (!isFormValid || loading) && styles.signupButtonDisabled,
                pressed && !loading && isFormValid && styles.signupButtonPressed
              ]}
              onPress={handleSignup}
              disabled={!isFormValid || loading}
            >
              <Text style={styles.signupButtonText}>
                {loading ? 'Creating Account...' : 'Sign up'}
              </Text>
            </Pressable>
          </View>

          <View style={styles.dividerContainer}>
            <View style={styles.divider} />
            <Text style={styles.dividerText}>or sign up with</Text>
            <View style={styles.divider} />
          </View>

          <View style={styles.socialButtons}>
            <Pressable
              style={({ pressed }) => [
                styles.socialButton,
                pressed && styles.socialButtonPressed
              ]}
              onPress={() => handleSocialSignup('Facebook')}
            >
              <Image
                source={{
                  uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCQM3ADk3N9aMFvUUrSE3OYQkYY3k_uOlzRssS6zAZ4HgOg4MHq1_8uNsLwMqO91BZpOHdt5qbanwfXkT0Rofn2Xt1HOROLpLXvKuQWrbWvKIkQrMiHg7qJUnFeXiqmfBa7Qt4oRAZc7TT3QdIQZ1ffDSe_FbU8zPcmhzUYdxrG5PmWFTy_wNOZWQ4_ar9qx8OD7dGtiCMcUF5g4kk0Foh-EN0iCzBXEbXe3lfhPrj1YoOVm1LR91CIc2HkOcCRDjDNJ-JzqY-At5I'
                }}
                style={styles.socialIcon}
              />
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.socialButton,
                pressed && styles.socialButtonPressed
              ]}
              onPress={() => handleSocialSignup('Google')}
            >
              <Image
                source={{
                  uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDfzHYXEayac3o_QUjpJRXOC4xwXDtIRps7Tw00bWB9yP3LYF4bafAeLGpSwYYi9aivPYoSsYwzkxFLuhb3wHLLmgBShFz-2gMCANkQXowpsTkD2YbQaD0fBo4VK8kVBHUVgFXpX0KHCsXWgCujHtVhGCnu4ke0gL5vKDC8TkziDIt288jC2eVVbI4FO_R2PetWyOWpEEipcI3o0xqrinceQEzHfuOdKKKuY3e_UrrwWr4aZDkdG9w_hlLI0ohHaojINzARM441EyI'
                }}
                style={styles.socialIcon}
              />
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.socialButton,
                pressed && styles.socialButtonPressed
              ]}
              onPress={() => handleSocialSignup('Apple')}
            >
              <Image
                source={{
                  uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB8cMj-yuqOXVQsyBuysyVldXlHVXhHe11Zg5CVIEFUw5oY3cl-htqi4szLDnK0gLcGI2X3J_olDdo6x-zYWXdRIH-5xXzbErGHYccAC5RCYhx53Stvp51RR6tbxIB3y5TUToIxGtERwi2IjAhr-lHw8xTN33gV3JndDrZ5OQdln0bDQalR3fQaEpzPPimbeaF3_FiaSiMjMoer0hAQpbZl9BgInfVpOZy-wg2rvE7RDdlx1kryeVHJlL_x0CcGSaBlj1w92bPdUo4'
                }}
                style={styles.socialIcon}
              />
            </Pressable>
          </View>

          <View style={styles.loginContainer}>
            <Text style={styles.loginText}>
              Already have an account ?{' '}
              <Pressable onPress={handleLogin}>
                <Text style={styles.loginLink}>Sign in</Text>
              </Pressable>
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F97316',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: 32,
  },
  skipButton: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  skipButtonPressed: {
    backgroundColor: '#F3F4F6',
    borderColor: '#9CA3AF',
  },
  skipButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#111827',
    marginBottom: 32,
    fontFamily: 'Poppins',
  },
  form: {
    marginBottom: 24,
  },
  errorText: {
    color: '#DC2626',
    fontSize: 14,
    marginBottom: 16,
    textAlign: 'center',
    backgroundColor: '#FEF2F2',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#111827',
    backgroundColor: '#F9FAFB',
  },
  passwordContainer: {
    position: 'relative',
  },
  eyeIcon: {
    position: 'absolute',
    right: 12,
    top: 12,
    padding: 4,
  },
  eyeIconText: {
    fontSize: 20,
    color: '#9CA3AF',
  },
  termsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 24,
    paddingHorizontal: 8,
  },
  checkbox: {
    marginRight: 12,
    marginTop: 2,
  },
  checkboxInner: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    borderColor: '#F97316',
    backgroundColor: '#F97316',
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  termsText: {
    fontSize: 14,
    color: '#6B7280',
    flex: 1,
    lineHeight: 20,
  },
  termsLink: {
    color: '#F97316',
    fontWeight: '600',
  },
  signupButton: {
    backgroundColor: '#F97316',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  signupButtonPressed: {
    backgroundColor: '#EA580C',
    transform: [{ scale: 0.98 }],
  },
  signupButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  signupButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: '#E5E7EB',
  },
  dividerText: {
    paddingHorizontal: 16,
    fontSize: 14,
    color: '#6B7280',
  },
  socialButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    marginBottom: 32,
  },
  socialButton: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 20,
    padding: 12,
  },
  socialButtonPressed: {
    backgroundColor: '#F3F4F6',
    borderColor: '#D1D5DB',
    transform: [{ scale: 0.95 }],
  },
  socialIcon: {
    width: 24,
    height: 24,
  },
  loginContainer: {
    alignItems: 'center',
  },
  loginText: {
    fontSize: 14,
    color: '#6B7280',
  },
  loginLink: {
    fontWeight: '600',
    color: '#F97316',
  },
});
