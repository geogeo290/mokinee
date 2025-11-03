import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  StatusBar,
  SafeAreaView,
  ScrollView,
  Alert,
  Dimensions,
} from 'react-native';
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { Platform} from 'react-native';
import { useNavigation } from '@react-navigation/native';

const { width } = Dimensions.get('window');


export function Policy() {
    const navigation = useNavigation();
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Header */}
      <View style={styles.header}>
             <TouchableOpacity
               style={styles.backButton}
               onPress={() => navigation.goBack()}
             >
               <MaterialCommunityIcons name="arrow-left" size={width * 0.06} color="#fff" />
             </TouchableOpacity>
             <Text style={styles.headerTitle}>Politique De Confidentialité</Text>
             
           </View>
      {/* Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.introText}>
          Chez <Text style={styles.bold}>MOKINE</Text>, la protection de vos
          données est une priorité. En utilisant notre application, vous
          acceptez la collecte et l'utilisation de certaines informations
          nécessaires pour améliorer votre expérience et assurer le bon
          fonctionnement du service.
        </Text>

        {/* Section 1 */}
        <Text style={styles.sectionTitle}>1. Informations collectées</Text>
        <View style={styles.bulletList}>
          <View style={styles.bulletItem}>
            <Text style={styles.bullet}>•</Text>
            <Text style={styles.bulletText}>
              Photos et données de vos animaux transmises pour le
              prédiagnostic.
            </Text>
          </View>
          <View style={styles.bulletItem}>
            <Text style={styles.bullet}>•</Text>
            <Text style={styles.bulletText}>
              Données de localisation (uniquement si vous activez la
              géolocalisation).
            </Text>
          </View>
          <View style={styles.bulletItem}>
            <Text style={styles.bullet}>•</Text>
            <Text style={styles.bulletText}>
              Informations de base du compte (nom, téléphone, e-mail).
            </Text>
          </View>
        </View>

        {/* Section 2 */}
        <Text style={styles.sectionTitle}>2. Utilisation des données</Text>
        <Text style={styles.normalText}>
          Vos données sont utilisées pour :
        </Text>
        <View style={styles.bulletList}>
          <View style={styles.bulletItem}>
            <Text style={styles.bullet}>•</Text>
            <Text style={styles.bulletText}>
              Fournir des prédiagnostics et recommandations.
            </Text>
          </View>
          <View style={styles.bulletItem}>
            <Text style={styles.bullet}>•</Text>
            <Text style={styles.bulletText}>
              Améliorer la qualité de nos services.
            </Text>
          </View>
          <View style={styles.bulletItem}>
            <Text style={styles.bullet}>•</Text>
            <Text style={styles.bulletText}>
              Mettre en relation éleveurs et vétérinaires.
            </Text>
          </View>
        </View>

        {/* Section 3 */}
        <Text style={styles.sectionTitle}>3. Partage des données</Text>
        <Text style={styles.normalText}>
          Nous ne partageons vos données qu'avec les vétérinaires partenaires
          et uniquement dans le cadre de votre demande de suivi.
        </Text>
        <Text style={styles.normalText}>
          Vos informations ne sont jamais vendues à des tiers.
        </Text>

        {/* Section 4 */}
        <Text style={styles.sectionTitle}>4. Sécurité</Text>
        <Text style={styles.normalText}>
          Nous mettons en place des mesures techniques pour protéger vos
          données contre tout accès non autorisé.
        </Text>

        {/* Section 5 */}
        <Text style={styles.sectionTitle}>5. Vos droits</Text>
        <Text style={styles.normalText}>Vous pouvez à tout moment demander l'accès à vos données,
            leur correction ou leur suppression en nous contactant via l'application.
        </Text>

        <View style={styles.bottomPadding} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
 container: { 
     flex: 1, 
     backgroundColor: '#f5f5f5',
      paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
 
   },
   header: {
     flexDirection: 'row',
     alignItems: 'center',
     paddingHorizontal: width * 0.04,
     paddingVertical: width * 0.03,
     backgroundColor: '#ffffff',
     elevation: 1,
     shadowColor: '#000',
     shadowOffset: { width: 0, height: 1 },
     shadowOpacity: 0.1,
     shadowRadius: 2,
   },
   backButton: {
     backgroundColor: "#0a7b46",
     borderRadius: 30,
     width: width * 0.1,
     height: width * 0.1,
     alignItems: "center",
     justifyContent: "center",
     marginTop: width * 0.03,
     marginRight: width * 0.04,
   },
   headerTitle: {
     fontSize: width * 0.05,
     fontWeight: '800',
   
     color: '#000',
     flex: 1,
     textAlign: 'center',
     marginTop: width * 0.02,
   },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  introText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#333333',
    marginBottom: 24,
  },
  bold: {
    fontWeight: '700',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1B5E3E',
    marginTop: 8,
    marginBottom: 12,
  },
  normalText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#333333',
    marginBottom: 12,
  },
  bulletList: {
    marginBottom: 16,
  },
  bulletItem: {
    flexDirection: 'row',
    marginBottom: 8,
    paddingRight: 10,
  },
  bullet: {
    fontSize: 15,
    color: '#333333',
    marginRight: 8,
    marginTop: 1,
  },
  bulletText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 22,
    color: '#333333',
  },
  bottomPadding: {
    height: 40,
  },
});
