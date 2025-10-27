import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuth } from '../context/AuthContext';
import RoleSelect from '../screens/Onboarding/RoleSelect';
import Signup from '../screens/Onboarding/Signup';
import Login from '../screens/Onboarding/Login';
import WelcomeScreen from '../screens/Onboarding/WelcomeScreen';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import Profile from '../screens/Student/Profile';
import MyOrders from '../screens/Student/MyOrders';
import Favorites from '../screens/Student/Favorites';
import RiderHome from '../screens/Rider/Home';
import RiderProfile from '../screens/Rider/Profile';
import RiderOrders from '../screens/Rider/Orders';
import RiderEarnings from '../screens/Rider/Earnings';
import Addresses from '../screens/Student/Addresses';
import Verification from '../screens/Rider/Verification';
import Vendors from '../screens/Student/Vendors';
import Categories from '../screens/Student/Categories';
import CategoryDetail from '../screens/Student/CategoryDetail';
import VendorDetail from '../screens/Student/VendorDetail';
import Checkout from '../screens/Student/Checkout';
import OrderTracking from '../screens/Student/OrderTracking';
import OrderDetail from '../screens/Student/OrderDetail';
import ReorderReview from '../screens/Student/ReorderReview';
import Notifications from '../screens/Settings/Notifications';
import Settings from '../screens/Settings/Settings';
import Language from '../screens/Settings/Language';
import About from '../screens/Support/About';
import TermsOfUse from '../screens/Legal/TermsOfUse';
import PrivacyPolicy from '../screens/Legal/PrivacyPolicy';
import PaystackWebView from '../screens/Payments/PaystackWebView';
import UssdPending from '../screens/Payments/UssdPending';
import BankTransferPending from '../screens/Payments/BankTransferPending';
import AppShell from '../components/AppShell';
import Payments from '../screens/Payments/Payments';
import Cart from '../screens/Student/Cart';
import Search from '../screens/Search/Search';
import Chat from '../screens/Support/Chat';
import FAQ from '../screens/Support/FAQ';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function QuickCard({ title, icon, onPress }: { title: string; icon: string; onPress: () => void }) {
  return (
    <Pressable 
      style={({ pressed }) => [
        styles.quickCard, 
        pressed && styles.quickCardPressed
      ]} 
      onPress={onPress}
    >
      <Text style={styles.quickIcon}>{icon}</Text>
      <Text style={styles.quickTitle}>{title}</Text>
    </Pressable>
  );
}

function StudentHome({ navigation }: any) {
  return (
    <AppShell
      title="Home"
      onMenuPress={() => {}}
      onBackPress={navigation.canGoBack() ? () => navigation.goBack() : undefined}
      showBack={navigation.canGoBack()}
      onAvatarPress={() => navigation.navigate('Profile')}
      onHome={() => navigation.navigate('StudentStack', { screen: 'HomeTab' })}
      onVendors={() => navigation.navigate('StudentStack', { screen: 'Categories' })}
      onOrders={() => navigation.navigate('StudentStack', { screen: 'Cart' })}
      onFavorites={() => navigation.navigate('StudentStack', { screen: 'FavoritesTab' })}
      onProfile={() => navigation.navigate('Profile')}
      onNotifications={() => navigation.navigate('Search')}
      onBellPress={() => navigation.navigate('Notifications')}
    >
      <ScrollView contentContainerStyle={styles.homeContainer}>
        <View>
          <Text style={{ color: '#6B7280' }}>Hello Abdelalim</Text>
          <Text style={{ color: '#111827', fontSize: 22, fontWeight: '700', marginTop: 4 }}>What meal do You Want?</Text>
        </View>

        <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} style={{ marginTop: 12 }}>
          <View style={{ backgroundColor: '#FF6B00', borderRadius: 16, padding: 16, flexDirection: 'row', alignItems: 'center', width: 320, marginRight: 12 }}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: '#fff', fontSize: 16, fontWeight: '700' }}>Our Best Seller!</Text>
              <Text style={{ color: '#fff', marginTop: 4 }}>Loved by thousands, now it's your turn!</Text>
              <Pressable style={{ backgroundColor: '#fff', borderRadius: 10, paddingVertical: 8, paddingHorizontal: 12, marginTop: 12 }} onPress={() => navigation.navigate('StudentStack', { screen: 'Vendors' })}>
                <Text style={{ color: '#FF6B00', fontWeight: '700' }}>Order now</Text>
              </Pressable>
            </View>
            <View style={{ width: '40%' }}>
              <Text style={{ fontSize: 64 }}>🍔</Text>
            </View>
          </View>
          <View style={{ backgroundColor: '#0ea5e9', borderRadius: 16, padding: 16, flexDirection: 'row', alignItems: 'center', width: 320 }}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: '#fff', fontSize: 16, fontWeight: '700' }}>Fast Delivery</Text>
              <Text style={{ color: '#fff', marginTop: 4 }}>We bring it hot and fresh to you.</Text>
            </View>
            <View style={{ width: '40%' }}>
              <Text style={{ fontSize: 64 }}>🚀</Text>
            </View>
          </View>
        </ScrollView>

        <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 8 }}>
          <View style={{ width: 8, height: 8, backgroundColor: '#d1d5db', borderRadius: 4, marginHorizontal: 4 }} />
          <View style={{ width: 16, height: 8, backgroundColor: '#FF6B00', borderRadius: 4, marginHorizontal: 4 }} />
          <View style={{ width: 8, height: 8, backgroundColor: '#d1d5db', borderRadius: 4, marginHorizontal: 4 }} />
        </View>

        <View style={styles.section}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <Text style={styles.sectionTitle}>Categories</Text>
            <Pressable onPress={() => navigation.navigate('StudentStack', { screen: 'Categories' })}><Text style={{ color: '#FF6B00' }}>See more</Text></Pressable>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
            {[
              { label: 'Burger', icon: '🍔' },
              { label: 'Pizza', icon: '🍕' },
              { label: 'Chicken', icon: '🍗' },
              { label: 'Salad', icon: '🥗' },
            ].map(({ label, icon }) => (
              <Pressable key={label} onPress={() => navigation.navigate('Search', { q: label })} style={{ alignItems: 'center' }}>
                <View style={{ backgroundColor: '#fff', padding: 12, borderRadius: 12, elevation: 2 }}>
                  <Text style={{ fontSize: 28 }}>{icon}</Text>
                </View>
                <Text style={{ marginTop: 8, color: '#111827' }}>{label}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <Text style={styles.sectionTitle}>Popular Meals</Text>
            <Pressable onPress={() => navigation.navigate('StudentStack', { screen: 'Categories' })}><Text style={{ color: '#FF6B00' }}>See more</Text></Pressable>
          </View>

          <View style={{ backgroundColor: '#fff', borderRadius: 16, padding: 12, elevation: 2, flexDirection: 'row', gap: 12 }}>
            <View style={{ width: 96, height: 96, backgroundColor: '#f3f4f6', borderRadius: 12, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: 48 }}>🍔</Text></View>
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ fontWeight: '700' }}>Jumbo Burger</Text>
                <Text>❤️</Text>
              </View>
              <Text style={{ color: '#6B7280', marginTop: 4 }}>Fast food Burger, Chicken, Meat, Different type of sandwiches.</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6 }}>
                <Text>⭐ 4.8</Text>
                <Text style={{ marginLeft: 12 }}>🔥 5900 C</Text>
              </View>
              <View style={{ alignItems: 'flex-end', marginTop: 8 }}>
                <Pressable style={{ backgroundColor: '#fff', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 10, paddingVertical: 6, paddingHorizontal: 12 }} onPress={() => navigation.navigate('StudentStack', { screen: 'Cart' })}>
                  <Text style={{ color: '#FF6B00', fontWeight: '700' }}>add</Text>
                </Pressable>
              </View>
            </View>
          </View>

          <View style={{ backgroundColor: '#fff', borderRadius: 16, padding: 12, elevation: 2, marginTop: 12 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ fontWeight: '700' }}>Margherita Pizza</Text>
              <Text>🤍</Text>
            </View>
            <View style={{ alignItems: 'flex-end', marginTop: 48 }}>
              <Pressable style={{ backgroundColor: '#fff', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 10, paddingVertical: 6, paddingHorizontal: 12 }} onPress={() => navigation.navigate('StudentStack', { screen: 'Cart' })}>
                <Text style={{ color: '#FF6B00', fontWeight: '700' }}>add</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </ScrollView>
    </AppShell>
  );
}

function StudentTabs() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false, tabBarStyle: { display: 'none' }, tabBarLabelStyle: { fontSize: 12, fontWeight: '600' } }}>
      <Tab.Screen name="HomeTab" component={StudentHome} options={{ tabBarLabel: 'Home', tabBarIcon: () => <Text>🏠</Text> }} />
      <Tab.Screen name="Vendors" component={Vendors} options={{ tabBarLabel: 'Vendors', tabBarIcon: () => <Text>🍽️</Text> }} />
      <Tab.Screen name="OrdersTab" component={MyOrders} options={{ tabBarLabel: 'Orders', tabBarIcon: () => <Text>🧾</Text> }} />
      <Tab.Screen name="FavoritesTab" component={Favorites} options={{ tabBarLabel: 'Favs', tabBarIcon: () => <Text>⭐</Text> }} />
      <Tab.Screen name="Categories" component={Categories} options={{ tabBarButton: () => null }} />
      <Tab.Screen name="CategoryDetail" component={CategoryDetail} options={{ tabBarButton: () => null }} />
      <Tab.Screen name="Cart" component={Cart} options={{ tabBarButton: () => null }} />
    </Tab.Navigator>
  );
}

export default function RootNavigator() {
  const { token, role } = useAuth();
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!token ? (
          <>
            <Stack.Screen name="Welcome" component={WelcomeScreen} />
            <Stack.Screen name="Login" component={Login} />
            <Stack.Screen name="Signup" component={Signup} />
            <Stack.Screen name="PickRole" component={RoleSelect} />
          </>
        ) : role === 'student' ? (
          <>
            <Stack.Screen name="StudentStack" component={StudentTabs} />
            <Stack.Screen name="Cart" component={Cart} />
            <Stack.Screen name="VendorDetail" component={VendorDetail} />
            <Stack.Screen name="Checkout" component={Checkout} />
            <Stack.Screen name="OrderTracking" component={OrderTracking} />
            <Stack.Screen name="OrderDetail" component={OrderDetail} />
            <Stack.Screen name="ReorderReview" component={ReorderReview} />
            <Stack.Screen name="Notifications" component={Notifications} />
            <Stack.Screen name="Profile" component={Profile} />
            <Stack.Screen name="Paystack" component={PaystackWebView} />
            <Stack.Screen name="UssdPending" component={UssdPending} />
            <Stack.Screen name="BankTransferPending" component={BankTransferPending} />
            <Stack.Screen name="Addresses" component={Addresses} />
            <Stack.Screen name="Search" component={Search} />
            <Stack.Screen name="Payments" component={Payments} />
            <Stack.Screen name="Chat" component={Chat} />
            <Stack.Screen name="FAQ" component={FAQ} />
            <Stack.Screen name="About" component={About} />
            <Stack.Screen name="Language" component={Language} />
            <Stack.Screen name="AppSettings" component={Settings} />
            <Stack.Screen name="TermsOfUse" component={TermsOfUse} />
            <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicy} />
          </>
        ) : role === 'rider' ? (
          <>
            <Stack.Screen name="RiderStack" component={RiderHome} />
            <Stack.Screen name="RiderProfile" component={RiderProfile} />
            <Stack.Screen name="RiderOrders" component={RiderOrders} />
            <Stack.Screen name="RiderEarnings" component={RiderEarnings} />
            <Stack.Screen name="Verification" component={Verification} />
            <Stack.Screen name="Support" component={Chat} />
          </>
        ) : (
          <Stack.Screen name="PickRole" component={RoleSelect} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  homeContainer: { padding: 16, paddingBottom: 100 },
  welcome: { fontSize: 22, fontWeight: '700' },
  welcomeSub: { marginTop: 4, color: '#6b7280' },
  quickGrid: { marginTop: 12, flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  quickCard: { backgroundColor: 'white', borderRadius: 16, padding: 16, width: '47%', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 6, elevation: 2 },
  quickCardPressed: { backgroundColor: '#F9FAFB', transform: [{ scale: 0.95 }], shadowOpacity: 0.12, elevation: 4 },
  quickIcon: { fontSize: 20 },
  quickTitle: { marginTop: 8, fontWeight: '700' },
  section: { marginTop: 16 },
  sectionTitle: { fontWeight: '700', marginBottom: 8 },
  featuredCard: { backgroundColor: 'white', borderRadius: 16, padding: 16, borderWidth: StyleSheet.hairlineWidth, borderColor: '#e5e7eb' },
  featuredTitle: { fontWeight: '700', marginBottom: 6 },
  link: { color: '#0ea5e9', fontWeight: '700' },
});


