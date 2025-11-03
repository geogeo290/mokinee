import { useNavigation } from "@react-navigation/native";
import { 
  ImageBackground, 
  StatusBar, 
  StyleSheet, 
  Text, 
  TouchableOpacity, 
  View,
  Dimensions,
  Platform
} from "react-native";

const { height, width } = Dimensions.get('window');

// Détection des différentes tailles d'écran
const isSmallDevice = height < 700;
const isTinyDevice = height < 600;
const isTablet = width > 600;

// Fonction pour normaliser les tailles
const scale = width / 375;
const normalize = (size) => {
  const newSize = size * scale;
  if (Platform.OS === 'ios') {
    return Math.round(newSize);
  }
  return Math.round(newSize) - 2;
};

export function Onboarding1() {
  const navigation = useNavigation();
  
  return (
    <View style={{ flex: 1 }}>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />
      <ImageBackground
        source={require('../../assets/images/eleveur.jpeg')}
        style={styles.background}
      >
        {/* Overlay noir transparent */}
        <View style={styles.overlay} />

        {/* Contenu en bas */}
        <View style={styles.content}>
          {/* Ligne 1 : grand texte */}
          <Text style={styles.title}>
            Protéger vos animaux même à distance
          </Text>

          {/* Ligne 2 : petit texte */}
          <Text style={styles.subtitle}>
            Les maladies animales frappent sans prévenir. Chaque perte est un coup
            dur pour votre famille et votre communauté.
          </Text>

          {/* Ligne 3 : deux traits */}
          <View style={styles.stepper}>
            <View style={styles.activeLine} />
            <View style={styles.inactiveLine} />
          </View>

          {/* Ligne 4 : boutons */}
          <View style={styles.buttonsContainer}>
            <TouchableOpacity 
              onPress={() => navigation.navigate('onboarding3')} 
              style={styles.skipButton}
              activeOpacity={0.7}
            >
              <Text style={styles.skipText}>Passer</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              onPress={() => navigation.navigate('onboarding2')} 
              style={styles.nextButton}
              activeOpacity={0.8}
            >
              <Text style={styles.nextText}>Suivant</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    resizeMode: "cover",
    justifyContent: "flex-end",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#000000b9",
  },
  content: {
    paddingHorizontal: isTablet ? width * 0.1 : width * 0.05,
    paddingBottom: isTinyDevice ? 30 : isSmallDevice ? 40 : 50,
    alignItems: "center",
    maxWidth: isTablet ? 600 : '100%',
    alignSelf: 'center',
    width: '100%',
  },
  title: {
    fontSize: isTinyDevice ? normalize(20) : isSmallDevice ? normalize(22) : isTablet ? normalize(28) : normalize(24),
    fontWeight: "bold",
    color: "#fff",
    textAlign: "center",
    marginBottom: isTinyDevice ? 10 : 15,
    lineHeight: isTinyDevice ? normalize(26) : isSmallDevice ? normalize(28) : normalize(32),
    paddingHorizontal: 10,
  },
  subtitle: {
    fontSize: isTinyDevice ? normalize(12) : isSmallDevice ? normalize(13) : isTablet ? normalize(16) : normalize(14),
    color: "#fff",
    textAlign: "center",
    lineHeight: isTinyDevice ? normalize(18) : isSmallDevice ? normalize(19) : normalize(22),
    marginBottom: isTinyDevice ? 20 : 25,
    paddingHorizontal: isTablet ? 40 : 10,
  },
  stepper: {
    flexDirection: "row",
    marginBottom: isTinyDevice ? 20 : isSmallDevice ? 25 : 30,
  },
  activeLine: {
    width: isTinyDevice ? 25 : isTablet ? 40 : 30,
    height: isTinyDevice ? 3 : 4,
    backgroundColor: "#0a7b46",
    borderRadius: 2,
    marginHorizontal: 5,
  },
  inactiveLine: {
    width: isTinyDevice ? 25 : isTablet ? 40 : 30,
    height: isTinyDevice ? 3 : 4,
    backgroundColor: "#fff",
    borderRadius: 2,
    marginHorizontal: 5,
  },
  buttonsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    width: '100%',
    paddingHorizontal: 10,
  },
  skipButton: {
    paddingVertical: isTinyDevice ? 10 : isSmallDevice ? 12 : 14,
    paddingHorizontal: isTinyDevice ? 20 : isSmallDevice ? 25 : isTablet ? 35 : 30,
    borderWidth: 1,
    borderColor: "#fff",
    marginRight: 15,
    borderRadius: 6,
    minWidth: isTinyDevice ? 90 : 100,
    alignItems: 'center',
  },
  skipText: {
    color: "#fff",
    fontSize: isTinyDevice ? normalize(14) : isTablet ? normalize(18) : normalize(16),
    fontWeight: "500",
  },
  nextButton: {
    paddingVertical: isTinyDevice ? 10 : isSmallDevice ? 12 : 14,
    paddingHorizontal: isTinyDevice ? 20 : isSmallDevice ? 25 : isTablet ? 35 : 30,
    backgroundColor: "#0a7b46",
    borderRadius: 6,
    minWidth: isTinyDevice ? 90 : 100,
    alignItems: 'center',
  },
  nextText: {
    color: "#fff",
    fontSize: isTinyDevice ? normalize(14) : isTablet ? normalize(18) : normalize(16),
    fontWeight: "bold",
  },
});