import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, Image, ScrollView, Switch } from 'react-native';
import AppShell from '../../components/AppShell';
import { useAuth } from '../../context/AuthContext';

const Profile = ({ navigation }: any) => {
  const { user, logout } = useAuth();
  const [darkMode, setDarkMode] = useState(false);

  const menuItems = [
    {
      id: 1,
      title: 'About odgdelivery',
      description: 'Active Bids, My Orders, Orders',
      icon: '📝',
      iconColor: '#F97316',
      onPress: () => navigation.navigate('About'),
    },
    {
      id: 2,
      title: 'Language',
      description: 'Active Ads, Sales, Seller Profile',
      icon: '🌐',
      iconColor: '#10B981',
      onPress: () => navigation.navigate('Language'),
    },
    {
      id: 3,
      title: 'Favorites',
      description: 'Items and Lots You Saved',
      icon: '❤️',
      iconColor: '#EF4444',
      onPress: () => navigation.navigate('StudentStack', { screen: 'FavoritesTab' }),
    },
    {
      id: 4,
      title: 'Settings',
      description: 'Security and Notifications',
      icon: '⚙️',
      iconColor: '#10B981',
      onPress: () => navigation.navigate('AppSettings'),
    },
    {
      id: 5,
      title: 'FAQ',
      description: 'Payments, Payout, Gift Cards, Credits',
      icon: '❓',
      iconColor: '#3B82F6',
      onPress: () => navigation.navigate('FAQ'),
    },
    {
      id: 6,
      title: 'Terms Of Use',
      description: 'Security and Notifications',
      icon: '📄',
      iconColor: '#8B5CF6',
      onPress: () => navigation.navigate('TermsOfUse'),
    },
    {
      id: 7,
      title: 'Privacy Policy',
      description: 'Security and Notifications',
      icon: '🔒',
      iconColor: '#6366F1',
      onPress: () => navigation.navigate('PrivacyPolicy'),
    },
  ];

  const handleLogout = async () => {
    try {
      await logout();
      // Navigation handled by RootNavigator
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const handleEditProfile = () => {
    console.log('Edit profile pressed');
  };

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  return (
    <AppShell
      title="Profile"
      onBackPress={navigation.canGoBack() ? () => navigation.goBack() : undefined}
      showBack={navigation.canGoBack()}
      onHome={() => navigation.navigate('StudentStack', { screen: 'HomeTab' })}
      onVendors={() => navigation.navigate('StudentStack', { screen: 'Categories' })}
      onOrders={() => navigation.navigate('StudentStack', { screen: 'OrdersTab' })}
      onFavorites={() => navigation.navigate('StudentStack', { screen: 'FavoritesTab' })}
      onProfile={() => {}}
      onNotifications={() => navigation.navigate('Notifications')}
    >
      <ScrollView style={styles.scrollView}>

        {/* User Info */}
        <View style={styles.userSection}>
          <Image
            source={{
              uri: user?.avatar || 'https://lh3.googleusercontent.com/aida-public/AB6AXuBRN48tTI9GhmgW2jFP5o8ldL4mnbMwjnJthSRwyWPyEVn2REpGhIAU347sVPhrPi6Bg2kuRYi708oq7stn5GF7tVBBspjyopMsl8vToBh7vMNDnS7QXOR-WyfagVRkHFhU1AhuHyzrgaw8mahoSG5or-IDLmVaU_BPeJyZrtlibo0W_QQ90DgzVfDPPQrEq49SN185cJuJxlTOS2b9HOrPMOFT_Ur-2tEPP2XnSNyiOdlMcNOyJutUdnd-gJKk9xD7fTs2TCqmroo'
            }}
            style={styles.userAvatar}
          />
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{user?.name || 'User'}</Text>
            <Text style={styles.userEmail}>{user?.email || 'No email'}</Text>
          </View>
          <Pressable style={styles.editButton} onPress={handleEditProfile}>
            <Text style={styles.editIcon}>✏️</Text>
          </Pressable>
        </View>

        {/* Wallet Balance */}
        <View style={styles.walletCard}>
          <View style={styles.walletContent}>
            <View style={styles.walletIcon}>
              <Text style={styles.walletIconText}>👛</Text>
            </View>
            <Text style={styles.walletText}>Wallet balance</Text>
          </View>
          <Text style={styles.walletAmount}>₦{user?.wallet_balance || 0}</Text>
        </View>

        {/* Dark Mode Toggle */}
        <View style={styles.darkModeCard}>
          <View style={styles.darkModeContent}>
            <View style={styles.darkModeIcon}>
              <Text style={styles.darkModeIconText}>🌙</Text>
            </View>
            <Text style={styles.darkModeText}>Dark Mode</Text>
          </View>
          <Switch
            value={darkMode}
            onValueChange={toggleDarkMode}
            trackColor={{ false: '#E5E7EB', true: '#F97316' }}
            thumbColor={darkMode ? '#FFFFFF' : '#F3F4F6'}
          />
        </View>

        {/* Menu Items */}
        <View style={styles.menuSection}>
          {menuItems.map((item, index) => (
            <React.Fragment key={item.id}>
              <Pressable style={styles.menuItem} onPress={item.onPress}>
                <View style={[styles.menuIcon, { backgroundColor: `${item.iconColor}20` }]}>
                  <Text style={styles.menuIconText}>{item.icon}</Text>
                </View>
                <View style={styles.menuContent}>
                  <Text style={styles.menuTitle}>{item.title}</Text>
                  <Text style={styles.menuDescription}>{item.description}</Text>
                </View>
                <Text style={styles.menuArrow}>›</Text>
              </Pressable>
              {/* Add a section divider like the design after Settings */}
              {index === 3 && <View style={styles.sectionDivider} />}
            </React.Fragment>
          ))}
        </View>
      </ScrollView>
    </AppShell>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  headerButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 8,
  },
  headerIcon: {
    fontSize: 20,
    color: '#1F2937',
  },
  headerIconDanger: {
    color: '#EF4444',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    fontFamily: 'Roboto',
  },
  userSection: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  userAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
  },
  userInfo: {
    flex: 1,
    marginLeft: 16,
  },
  userName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: '#6B7280',
  },
  editButton: {
    padding: 8,
  },
  editIcon: {
    fontSize: 20,
    color: '#6B7280',
  },
  walletCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    // subtle shadow to match card look in design
    shadowColor: '#000000',
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  walletContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  walletIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FEF3C7',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  walletIconText: {
    fontSize: 20,
  },
  walletText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  walletAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  darkModeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  darkModeContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  darkModeIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  darkModeIconText: {
    fontSize: 20,
  },
  darkModeText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  menuSection: {
    paddingHorizontal: 16,
    marginBottom: 100,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 8,
    shadowColor: '#000000',
    shadowOpacity: 0.04,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  menuIconText: {
    fontSize: 20,
  },
  menuContent: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 2,
  },
  menuDescription: {
    fontSize: 12,
    color: '#6B7280',
  },
  menuArrow: {
    fontSize: 20,
    color: '#6B7280',
  },
  sectionDivider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 12,
  },
  bottomNavigation: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 16,
  },
  navItem: {
    alignItems: 'center',
  },
  navIcon: {
    fontSize: 20,
    marginBottom: 4,
  },
  activeNavIcon: {
    color: '#F97316',
  },
  navText: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  activeNavText: {
    color: '#F97316',
    fontWeight: '500',
  },
});

export default Profile;