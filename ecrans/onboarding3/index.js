import React from "react";
import {
  StyleSheet,
  Text,
  View,
  ImageBackground,
  TouchableOpacity,
  StatusBar,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useTranslation } from 'react-i18next';

export function Onboarding3() {
  const navigation = useNavigation();
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      
      <ImageBackground
        source={require("../../assets/images/beau.jpeg")}
        style={styles.background}
        resizeMode="cover"
      >
        <View style={styles.overlay} />

        <View style={styles.content}>
          <Text style={styles.title}>{t('onboarding.screen3.title')}</Text>

          <TouchableOpacity 
            style={styles.btnPrimary}
            onPress={() => navigation.navigate('inscription')}
          >
            <Text style={styles.btnTextPrimary}>{t('onboarding.screen3.signup')}</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.btnSecondary}
            onPress={() => navigation.navigate('connexion')}
          >
            <Text style={styles.btnTextSecondary}>{t('onboarding.screen3.login')}</Text>
          </TouchableOpacity>
        </View>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  background: {
    flex: 1,
    justifyContent: "flex-end",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#000000b9",
  },
  content: {
    padding: 20,
    alignItems: "center",
    marginBottom: 80,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 30,
  },
  btnPrimary: {
    backgroundColor: "#0a7b46",
    paddingVertical: 14,
    borderRadius: 6,
    width: "100%",
    alignItems: "center",
    marginBottom: 15,
  },
  btnTextPrimary: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  btnSecondary: {
    borderColor: "#fff",
    borderWidth: 1,
    paddingVertical: 14,
    borderRadius: 6,
    width: "100%",
    alignItems: "center",
  },
  btnTextSecondary: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});