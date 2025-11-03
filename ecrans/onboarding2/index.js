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
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";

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

export function Onboarding2() {
  const navigation = useNavigation();
  
  return (
    <View style={{ flex: 1 }}>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />
      <ImageBackground
        source={require('../../assets/images/veterinaire2.jpeg')}
        style={styles.background}
      >
        {/* Bouton retour */}
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
          activeOpacity={0.8}
        >
          <MaterialCommunityIcons 
            name="arrow-left" 
            size={isTinyDevice ? 20 : isTablet ? 28 : 24} 
            color="#fff" 
          />
        </TouchableOpacity>

        {/* Overlay noir transparent */}
        <View style={styles.overlay} />

        {/* Contenu en bas */}
        <View style={styles.content}>
          {/* Ligne 1 : grand texte */}
          <Text style={styles.title}>
            Un vétérinaire toujours à vos côtés
          </Text>

          {/* Ligne 2 : petit texte */}
          <Text style={styles.subtitle}>
            Avec Mokine, bénéficiez de l'expertise vétérinaire directement sur votre téléphone. Plus besoin d'attendre, l'aide est à portée de main.
          </Text>

          {/* Ligne 3 : deux traits */}
          <View style={styles.stepper}>
            <View style={styles.inactiveLine} />
            <View style={styles.activeLine} />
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
              onPress={() => navigation.navigate('onboarding3')} 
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
  backButton: {
    position: "absolute",
    top: Platform.OS === 'ios' 
      ? (isTinyDevice ? 40 : isSmallDevice ? 45 : 50)
      : (isTinyDevice ? 35 : isSmallDevice ? 40 : 45),
    left: isTablet ? 30 : 20,
    backgroundColor: "#0a7b46",
    borderRadius: isTinyDevice ? 20 : isTablet ? 30 : 25,
    width: isTinyDevice ? 36 : isTablet ? 50 : 40,
    height: isTinyDevice ? 36 : isTablet ? 50 : 40,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
});