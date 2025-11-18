import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { NavigationContainer } from '@react-navigation/native';
import { Text, TouchableOpacity } from 'react-native';
import 'react-native-gesture-handler';
import './i18n/i18n.config'; // Importation de la configuration i18n
import { useTranslation } from 'react-i18next';

// Importation des composants d'écrans.
import { Onboarding1 } from './ecrans/onboarding1';
import { Onboarding2 } from './ecrans/onboarding2';
import { Onboarding3 } from './ecrans/onboarding3';
import { Connexion } from './ecrans/connexion';
import { ForgotPassword } from './ecrans/forgotPassword';
import { ReinitialiserPassword, RenitialiserPassword } from './ecrans/reinitialiserPassword';
import { VerifierPassword } from './ecrans/verifierPassword';
import { Passwordreinitialiser } from './ecrans/passwordReinitialiser';
import { Inscription } from './ecrans/inscription';
import { Verifieremail } from './ecrans/verifiermail';
import { Accueil } from './ecrans/accueil';
import { Langue } from './ecrans/langue';
import { Notification, Notifications } from './ecrans/notifications';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { Discussions } from './ecrans/discussions';
import { Prediagnostic } from './ecrans/prediagnostic';
import { Paramnotif } from './ecrans/paramnotif';
import { Veterinaires } from './ecrans/veterinaires';
import { Contactvet } from './ecrans/contactvet';
import { Marketplace } from './ecrans/marketplace';
import { Profil } from './ecrans/profil';
import { Editer } from './ecrans/editer';
import { Carnets } from './ecrans/carnets';
import { Message } from './ecrans/message';
import { MesColliers } from './ecrans/collier';
import { Add } from './ecrans/add';
import { Info } from './ecrans/info';
import { Mescarnets } from './ecrans/mescarnets';
import { Localisation } from './ecrans/localisation';
import { Carne } from './ecrans/carne';
import { History } from './ecrans/history';
import { Accueilvet } from './ecrans/accueilvet';
import { Marketplacevet } from './ecrans/marketplacevet';
import { Video } from './ecrans/video';
import { Splash } from './ecrans/splash';
import { Profilvet } from './ecrans/profilvet';
import { Payement } from './ecrans/payement';
import { Produits } from './ecrans/produits';
import { Editervet } from './ecrans/editervet';
import { Chat } from './ecrans/chat';
import { Policy, policy } from './ecrans/policy';
import { Services } from './ecrans/services';
import { Faq } from './ecrans/faq';
import { Carnetvet } from './ecrans/carnetvet';
import { Detailvet } from './ecrans/detailvet';
import { Consultation } from './ecrans/consultation';
import { DetailConsultation } from './ecrans/detailconsultation';
import { Ajoutcarnet } from './ecrans/ajoutcarnet';
import { Utilisation } from './ecrans/utilisation';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// --- Tab Navigator principal ---
function MyTabs() {
  const { t } = useTranslation();
  
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#0a7b46",
        tabBarInactiveTintColor: "gray",
        tabBarStyle: { backgroundColor: "#fff", height: 60 },
        tabBarLabelStyle: { fontSize: 12, marginBottom: 5 },
      }}
    >
      <Tab.Screen
        name="Accueil"
        component={Accueil}
        options={{
          tabBarLabel: t('bottomTab.home'),
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="home" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="Discussion"
        component={Discussions}
        options={{
          tabBarLabel: t('bottomTab.discussion'),
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="chat-processing-outline" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="Marketplace"
        component={Marketplace}
        options={{
          tabBarLabel: t('bottomTab.marketplace'),
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="cart-outline" color={color} size={size} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

// --- Tab Navigator pour vétérinaires ---
function MyVetTabs() {
  const { t } = useTranslation();
  
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#0a7b46",
        tabBarInactiveTintColor: "gray",
        tabBarStyle: { backgroundColor: "#fff", height: 60 },
        tabBarLabelStyle: { fontSize: 12, marginBottom: 5 },
      }}
    >
      <Tab.Screen
        name="Accueil"
        component={Accueilvet}
        options={{
          tabBarLabel: t('bottomTab.home'),
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="home" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="chat"
        component={Chat}
        options={{
          tabBarLabel: t('bottomTab.discussion'),
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="chat-processing-outline" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="marketplacevet"
        component={Marketplacevet}
        options={{
          tabBarLabel: t('bottomTab.marketplace'),
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="cart-outline" color={color} size={size} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  const linking = {
    prefixes: ['mokine://'],
    config: { screens: { Onboarding1: 'verify' } },
  };

  return (
    <NavigationContainer linking={linking}>
      <Stack.Navigator initialRouteName='splash'>
        <Stack.Screen name="splash" component={Splash} options={{ headerShown: false }} />
        <Stack.Screen name="onboarding1" component={Onboarding1} options={{ headerShown: false }} />
        <Stack.Screen name="Homepage" component={MyTabs} options={{ headerShown: false }} />
        <Stack.Screen name="onboarding2" component={Onboarding2} options={{ headerShown: false }} />
        <Stack.Screen name="onboarding3" component={Onboarding3} options={{ headerShown: false }} />
        <Stack.Screen name="connexion" component={Connexion} options={{ headerShown: false }} />
        <Stack.Screen name="forgotpassword" component={ForgotPassword} options={{ headerShown: false }} />
        <Stack.Screen name="verifierpassword" component={VerifierPassword} options={{ headerShown: false }} />
        <Stack.Screen name="passwordreinitialiser" component={Passwordreinitialiser} options={{ headerShown: false }} />
        <Stack.Screen name="reinitialiserpassword" component={ReinitialiserPassword} options={{ headerShown: false }} />
        <Stack.Screen name="inscription" component={Inscription} options={{ headerShown: false }} />
        <Stack.Screen name="verifieremail" component={Verifieremail} options={{ headerShown: false }} />
        <Stack.Screen name="accueil" component={Accueil} options={{ headerShown: false }} />
        <Stack.Screen name="langue" component={Langue} options={{ headerShown: false }} />
        <Stack.Screen name="notifications" component={Notifications} options={{ headerShown: false }} />
        <Stack.Screen name="prediagnostic" component={Prediagnostic} options={{ headerShown: false }} />
        <Stack.Screen name="paramnotif" component={Paramnotif} options={{ headerShown: false }} />
        <Stack.Screen name="veterinaires" component={Veterinaires} options={{ headerShown: false }} />
        <Stack.Screen name="contactvet" component={Contactvet} options={{ headerShown: false }} />
        <Stack.Screen name="profil" component={Profil} options={{ headerShown: false }} />
        <Stack.Screen name="editer" component={Editer} options={{ headerShown: false }} />
        <Stack.Screen name="carnets" component={Carnets} options={{ headerShown: false }} />
        <Stack.Screen name="message" component={Message} options={{ headerShown: false }} />
        <Stack.Screen name="mescolliers" component={MesColliers} options={{ headerShown: false }} />
        <Stack.Screen name="add" component={Add} options={{ headerShown: false }} />
        <Stack.Screen name="info" component={Info} options={{ headerShown: false }} />
        <Stack.Screen name="mescarnets" component={Mescarnets} options={{ headerShown: false }} />
        <Stack.Screen name="localisation" component={Localisation} options={{ headerShown: false }} />
        <Stack.Screen name="carne" component={Carne} options={{ headerShown: false }} />
        <Stack.Screen name="history" component={History} options={{ headerShown: false }} />
        <Stack.Screen name="accueilvet" component={MyVetTabs} options={{ headerShown: false }} />
        <Stack.Screen name="video" component={Video} options={{ headerShown: false }} />
        <Stack.Screen name="payement" component={Payement} options={{ headerShown: false }} />
        <Stack.Screen name="profilvet" component={Profilvet} options={{ headerShown: false }} />
        <Stack.Screen name="produits" component={Produits} options={{ headerShown: false }} />
        <Stack.Screen name="editervet" component={Editervet} options={{ headerShown: false }} />
        <Stack.Screen name="policy" component={Policy} options={{ headerShown: false }} />
        <Stack.Screen name="services" component={Services} options={{ headerShown: false }} />
        <Stack.Screen name="faq" component={Faq} options={{ headerShown: false }} />
        <Stack.Screen name="carnetvet" component={Carnetvet} options={{ headerShown: false }} />
        <Stack.Screen name="detailvet" component={Detailvet} options={{ headerShown: false }} />
        <Stack.Screen name="consultation" component={Consultation} options={{ headerShown: false }} />
        <Stack.Screen name="detailconsultation" component={DetailConsultation} options={{ headerShown: false }}/>
        <Stack.Screen name="ajoutcarnet" component={Ajoutcarnet} options={{ headerShown: false }}/>
        <Stack.Screen name="utilisation" component={Utilisation} options={{ headerShown: false }}/>
      
      </Stack.Navigator>
    </NavigationContainer>
  );
}