import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  StatusBar,
  Dimensions,
  Platform,
} from "react-native";
import { useNavigation } from "@react-navigation/native";

const LogoApp = require('../../assets/images/blanc.png'); 

const { height, width } = Dimensions.get('window');

// Fonction pour déterminer si c'est un petit appareil
const isSmallDevice = height < 700;
const isTinyDevice = height < 600;

// Facteur d'échelle basé sur la largeur de l'écran
const scale = width / 375; // 375 est la largeur de référence (iPhone X)

// Fonction utilitaire pour dimensionner de manière responsive
const normalize = (size) => {
  const newSize = size * scale;
  if (Platform.OS === 'ios') {
    return Math.round(newSize);
  }
  return Math.round(newSize) - 2;
};

export function Langue() {
  const navigation = useNavigation();
  const [selectedLanguage, setSelectedLanguage] = useState(null);

  const handleLanguageSelect = (langue) => {
    setSelectedLanguage(langue);
    navigation.navigate("onboarding1", { langue });
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0a7b46" /> 

      <View style={styles.logoSection}>
        <Image 
          source={LogoApp} 
          style={styles.logo}
          resizeMode="contain"
          tintColor='#fff' 
        />
      </View>

      <View style={styles.languageCard}>
        <Text style={styles.title}>Choix de la langue</Text>
        <Text style={styles.subtitle}>
          Pour continuer, vous devez choisir votre langue d'utilisation de
          l'application
        </Text>

        {/* Français */}
        <TouchableOpacity
          style={styles.languageButton}
          onPress={() => handleLanguageSelect("francais")}
        >
          <Image
            source={{ uri: "https://flagcdn.com/w20/fr.png" }}
            style={styles.flag}
          />
          <Text style={styles.languageText}>Français</Text>
        </TouchableOpacity>

        {/* Anglais */}
        <TouchableOpacity
          style={styles.languageButton}
          onPress={() => handleLanguageSelect("anglais")}
        >
          <Image
            source={{ uri: "https://flagcdn.com/w20/gb.png" }}
            style={styles.flag}
          />
          <Text style={styles.languageText}>English</Text>
        </TouchableOpacity>

        {/* Fulfuldé */}
        <TouchableOpacity
          style={styles.languageButton}
          onPress={() => handleLanguageSelect("fulfulde")}
        >
          <Image
            source={{ uri: "https://flagcdn.com/w20/cm.png" }}
            style={styles.flag}
          />
          <Text style={styles.languageText}>Fulfuldé</Text>
        </TouchableOpacity>

        {/* Pidgin */}
        <TouchableOpacity
          style={styles.languageButton}
          onPress={() => handleLanguageSelect("pidgin")}
        >
          <Image
            source={{ uri: "https://flagcdn.com/w20/cm.png" }}
            style={styles.flag}
          />
          <Text style={styles.languageText}>Pidgin</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0a7b46",
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: width * 0.05, // 5% padding horizontal
  },
  logoSection: {
  position: 'absolute',
  top: 0,               // colle l'image tout en haut
  left: 0,              // nécessaire pour centrer horizontalement
  right: 0,             // nécessaire pour centrer horizontalement
  alignItems: 'center', // centre horizontalement le contenu
},

logo: {
  width: isTinyDevice ? 100 : isSmallDevice ? 120 : normalize(150),
  height: isTinyDevice ? 100 : isSmallDevice ? 120 : normalize(150),
  // plus besoin de marginBottom ici si tu veux coller en haut
},

  languageCard: {
    backgroundColor: '#fff',
    width: width > 500 ? 450 : '90%', // Pour les tablettes
    maxWidth: 450,
    padding: isTinyDevice ? 15 : isSmallDevice ? 20 : 25,
    borderRadius: normalize(20), 
    alignItems: 'center',
    justifyContent: 'center', 
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 8,
    marginTop: isTinyDevice ? 40 : isSmallDevice ? 55 : 70,
  },
  title: {
    fontSize: isTinyDevice ? normalize(20) : isSmallDevice ? normalize(22) : normalize(24),
    fontWeight: "bold",
    marginBottom: isTinyDevice ? 8 : 10,
    color: "#000",
    textAlign: "center",
  },
  subtitle: {
    fontSize: isTinyDevice ? normalize(12) : normalize(14),
    color: "#666",
    textAlign: "center",
    marginBottom: isTinyDevice ? 20 : isSmallDevice ? 25 : 30,
    lineHeight: normalize(20),
  },
  languageButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    paddingVertical: isTinyDevice ? 12 : isSmallDevice ? 13 : 15,
    paddingHorizontal: normalize(20),
    borderRadius: normalize(10),
    marginBottom: isTinyDevice ? 10 : isSmallDevice ? 12 : 15,
    width: "100%",
  },
  flag: {
    width: isTinyDevice ? 28 : normalize(35),
    height: isTinyDevice ? 20 : normalize(25), 
    marginRight: normalize(15),
    borderRadius: 4, 
    borderWidth: 0.5,
    borderColor: '#ddd',
  },
  languageText: {
    fontSize: isTinyDevice ? normalize(16) : normalize(18),
    color: "#000",
    fontWeight: '500',
  },
});