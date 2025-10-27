/**
 * @format
 */

import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';
// Firebase messaging disabled
// import messaging from '@react-native-firebase/messaging';

// messaging().setBackgroundMessageHandler(async _remoteMessage => {
//   // Handle background messages if needed
// });

AppRegistry.registerComponent(appName, () => App);
