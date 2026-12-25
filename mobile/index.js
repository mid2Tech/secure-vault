/**
 * @format
 */

// Bắt buộc nạp đầu tiên để cung cấp CSPRNG phần cứng (crypto.getRandomValues) cho AES-256-GCM & Generator
import 'react-native-get-random-values';

import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';

AppRegistry.registerComponent(appName, () => App);
