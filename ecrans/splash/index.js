// SplashScreen.js
import React, { useEffect } from 'react';
import { View, Image, StyleSheet, Dimensions, StatusBar } from 'react-native';

const logo = require('../../assets/images/splash.jpg');
const SPLASH_DURATION = 3000;

export function Splash({ navigation }) { // <-- on reçoit navigation
  useEffect(() => {
    const timer = setTimeout(() => {
      navigation.replace('langue'); // redirige vers la page langue après 10 secondes
    }, SPLASH_DURATION);

    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <View style={styles.container}>
      <StatusBar hidden={true} />
      <Image
        source={logo}
        style={styles.logo}
        resizeMode="contain"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    width: Dimensions.get('window').width * 0.8,
    height: Dimensions.get('window').height * 0.5,
  },
});
