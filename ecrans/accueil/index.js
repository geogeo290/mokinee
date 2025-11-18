

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  StatusBar,
  SafeAreaView,
  Linking,
  Platform,
  BackHandler,
  Alert,
  Modal,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Svg, { Circle } from 'react-native-svg';
import { useUserStore } from '../../store';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useCallback } from 'react';

const { width } = Dimensions.get('window');

// Composant pour le cercle de progression
const ProgressCircle = ({ size = width * 0.3, strokeWidth = 10, progress1 = 30, progress2 = 70, color1 = '#F0B138', color2 = '#8D6E63' }) => {
  const radius = (size - strokeWidth) / 2;
  const { t } = useTranslation();
 
  const circumference = 2 * Math.PI * radius;
  const arc1Length = (progress1 / 100) * circumference;
  const arc2Length = (progress2 / 100) * circumference;

  return (
    <View style={[styles.progressContainer, { width: size, height: size, borderRadius: size / 2 }]}>
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Circle cx={size / 2} cy={size / 2} r={radius} stroke="#E0E0E0" strokeWidth={strokeWidth} fill="transparent" />
        <Circle cx={size / 2} cy={size / 2} r={radius} stroke={color1} strokeWidth={strokeWidth} fill="transparent"
          strokeDasharray={`${arc1Length} ${circumference}`} strokeDashoffset={-circumference / 4} strokeLinecap="round" />
        <Circle cx={size / 2} cy={size / 2} r={radius} stroke={color2} strokeWidth={strokeWidth} fill="transparent"
          strokeDasharray={`${arc2Length} ${circumference}`} strokeDashoffset={-circumference / 4 - arc1Length} strokeLinecap="round" />
      </Svg>
      <View style={styles.progressContent}>
        <Text style={styles.progressNumber}>0</Text>
        <Text style={styles.progressLabel}>{t('home.progress.label')}</Text>
      </View>
    </View>
  );
};

// Composant pour les colliers
const CollarProgressRing = ({ size, strokeWidth = 4, percentage, color, isConnected }) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const arcLength = (percentage / 100) * circumference;

  return (
    <View style={{ width: size, height: size, position: 'relative' }}>
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Circle cx={size / 2} cy={size / 2} r={radius} stroke="#E0E0E0" strokeWidth={strokeWidth} fill="transparent" />
        <Circle cx={size / 2} cy={size / 2} r={radius} stroke={color} strokeWidth={strokeWidth} fill="transparent"
          strokeDasharray={`${arcLength} ${circumference}`} strokeDashoffset={-circumference / 4} strokeLinecap="round" />
      </Svg>
      <View style={{ position: 'absolute', width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={styles.ringPercentage}>{percentage}%</Text>
      </View>
      {!isConnected && (
        <View style={styles.disconnectedBadge}>
          <MaterialIcons name="link-off" size={12} color="#fff" />
        </View>
      )}
    </View>
  );
};

export function Accueil() {
  const user = useUserStore((state) => state.user);
  const { t } = useTranslation();
  const navigation = useNavigation();
  
  const [showConnectionModal, setShowConnectionModal] = useState(false);

  useEffect(() => {
    setShowConnectionModal(true);
  }, []);

  useFocusEffect(
    useCallback(() => {
      const backAction = () => {
        Alert.alert(
          t("home.alert.title"),
          t("home.alert.message"),
          [
            {
              text: t("home.alert.cancel"), 
              onPress: () => null,
              style: "cancel"
            },
            { 
              text: t("home.alert.confirm"), 
              onPress: () => BackHandler.exitApp() 
            }
          ]
        );
        return true;
      };

      const backHandler = BackHandler.addEventListener(
        'hardwareBackPress',
        backAction
      );

      return () => backHandler.remove();
    }, [t])
  );

  const colliersData = [
    { id: 1, percentage: 19, percentageColor: '#F44336', collarId: t('home.collars.noSignal'), heartRate: '72 bpm', temperature: '41°c', activity: t('home.collars.activity.active'), activityColor: '#4CAF50', location: `${t('home.regions.extremeNord')}, Maroua`, isConnected: false },
    { id: 2, percentage: 72, percentageColor: '#4CAF50', collarId: t('home.collars.noSignal'), heartRate: '75 bpm', temperature: '38°c', activity: t('home.collars.activity.inactive'), activityColor: '#999', location: `${t('home.regions.extremeNord')}, Maroua`, isConnected: false },
    { id: 3, percentage: 45, percentageColor: '#FF9800', collarId: t('home.collars.noSignal'), heartRate: '82 bpm', temperature: '39°c', activity: t('home.collars.activity.active'), activityColor: '#4CAF50', location: `${t('home.regions.centre')}, Yaoundé`, isConnected: false },
    { id: 4, percentage: 90, percentageColor: '#2196F3', collarId: t('home.collars.noSignal'), heartRate: '68 bpm', temperature: '37°c', activity: t('home.collars.activity.inactive'), activityColor: '#FFC107', location: `${t('home.regions.littoral')}, Douala`, isConnected: false },
    { id: 5, percentage: 25, percentageColor: '#F44336', collarId: t('home.collars.noSignal'), heartRate: '95 bpm', temperature: '40°c', activity: t('home.collars.activity.active'), activityColor: '#4CAF50', location: `${t('home.regions.ouest')}, Bafoussam`, isConnected: false },
  ];

  const articles = [
    {
      id: 1,
      auteur: 'Dr. Amina Ndongo',
      date: '12 octobre 2025',
      titre: 'Fièvre aphteuse : signes précoces et mesures de prévention chez les bovins',
      image: require('../../assets/images/article1.jpeg'),
      lien: 'https://www.youtube.com/watch?v=58wMtwB8Bmw',
    },
    {
      id: 2,
      auteur: 'UMASH',
      date: '20 septembre 2025',
      titre: 'Zoonoses bovines : comprendre les risques de transmission à l\'humain',
      image: require('../../assets/images/article2.jpeg'),
      lien: 'https://www.youtube.com/watch?v=J99eNiHmYh8',
    },
    {
      id: 3,
      auteur: 'MINEPIA CAMEROUN TV',
      date: "il y a 6 ans",
      titre: 'vaccination contre la peste des ruminants au Nord CRTV',
      image: require('../../assets/images/article3.jpeg'),
      lien: 'https://youtu.be/4vEruoqNq4M?si=aGgifh0TVvb2O_zi',
    },
  ];

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      {/* Modal de connexion */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={showConnectionModal}
        onRequestClose={() => setShowConnectionModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <MaterialIcons name="link-off" size={60} color="#D32F2F" style={styles.modalIcon} />
            <Text style={styles.modalTitle}>{t('home.modal.title')}</Text>
            <Text style={styles.modalMessage}>
              {t('home.modal.message')}
            </Text>
            <TouchableOpacity 
              style={styles.modalButton}
              onPress={() => setShowConnectionModal(false)}
            >
              <Text style={styles.modalButtonText}>{t('home.modal.button')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <View style={styles.container}>
        
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.profileSection}>
            <TouchableOpacity onPress={() => navigation.navigate('profil')}>
              <Image source={require('../../assets/images/veterinaire.jpeg')} style={styles.profileImage} />
            </TouchableOpacity>
            <View>
              <Text style={styles.greeting}>{t('home.greeting')}</Text>
              <Text style={styles.userName}>{user?.nom}</Text>
            </View>
          </View>
          <View style={styles.headerIcons}>
            <TouchableOpacity style={styles.notificationButton} onPress={() => navigation.navigate('notifications')}>
              <MaterialIcons name="notifications" size={26} color="green" />
              <View style={styles.notificationBadge}>
                <Text style={styles.badgeText}>1</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* CONTENU */}
        <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollView}>
          
          {/* Dashboard */}
          <View style={styles.dashboardCard}>
            <View style={styles.dashboardContent}>
              <ProgressCircle size={width * 0.35} strokeWidth={10} progress1={300} progress2={70} color2="#F0B138" color1="#8D6E63" />
              <View style={styles.statsContainer}>
                <View style={styles.statItem}>
                  <View style={styles.statRow}>
                    <View style={[styles.statDot, { backgroundColor: '#000' }]} />
                    <Text style={styles.statNumber}>0</Text>
                  </View>
                  <Text style={styles.statLabel}>{t('home.dashboard.underSurveillance')}</Text>
                </View>
                <View style={styles.statItem}>
                  <View style={styles.statRow}>
                    <View style={[styles.statDot, { backgroundColor: '#F0B138' }]} />
                    <Text style={styles.statNumber}>0</Text>
                  </View>
                  <Text style={styles.statLabel}>{t('home.dashboard.healthyAlert')}</Text>
                </View>
              </View>
            </View>

            {/* Message d'alerte de connexion */}
            <View style={styles.connectionAlert}>
              <View style={styles.alertRow}>
                <MaterialIcons name="link-off" size={24} color="#D32F2F" style={styles.alertIcon} />
                <Text style={styles.alertTitle}>{t('home.connectionAlert.title')}</Text>
              </View>
            </View>
          </View>

          {/* Colliers */}
          <View style={styles.collarSection}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.collarScrollContainer} style={styles.collarScrollView}>
              {colliersData.map((collier) => (
                <View key={collier.id} style={[styles.collarCard, { width: width * 0.45 }]}>
                  <View style={styles.collarHeader}>
                    <View style={styles.progressRing}>
                      <CollarProgressRing 
                        size={width * 0.13} 
                        strokeWidth={4} 
                        percentage={collier.percentage} 
                        color={collier.percentageColor}
                        isConnected={collier.isConnected}
                      />
                    </View>
                    <View style={styles.collarInfo}>
                      <Text style={styles.collarTitle}>{t('home.collars.title')}</Text>
                      <Text style={styles.collarId}>{collier.collarId}</Text>
                    </View>
                  </View>
                  <View style={styles.collarStats}>
                    <View style={styles.statRow}><MaterialIcons name="favorite" size={18} color="#F44336" style={styles.icon} /><Text style={styles.statValue}>{collier.heartRate}</Text></View>
                    <View style={styles.statRow}><MaterialIcons name="device-thermostat" size={18} color="#FF9800" style={styles.icon} /><Text style={styles.statValue}>{collier.temperature}</Text></View>
                    <View style={styles.statRow}><MaterialIcons name="pets" size={18} color={collier.activityColor} style={styles.icon} /><Text style={styles.statValue}>{collier.activity}</Text></View>
                    <View style={styles.statRow}><MaterialIcons name="location-on" size={18} color="#000" style={styles.icon} /><Text style={styles.statValue}>{collier.location}</Text></View>
                  </View>
                </View>
              ))}
            </ScrollView>
          </View>

          <TouchableOpacity onPress={() => navigation.navigate('mescolliers')} style={styles.seeMoreButton}>
            <Text style={styles.seeMoreText}>{t('home.seeMore')}</Text>
          </TouchableOpacity>

          {/* Boutons actions */}
          <View style={styles.actionButtons}>
            <TouchableOpacity style={[styles.actionButton, { backgroundColor: '#FFF3E0' }]} onPress={() => navigation.navigate('prediagnostic')}>
              <MaterialIcons name="device-hub" size={32} color="#FF9800" />
              <Text style={styles.actionText}>{t('home.actions.mokineIA')}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => navigation.navigate('carnets')} style={[styles.actionButton, { backgroundColor: '#E8F5E8' }]}>
              <MaterialIcons name="menu-book" size={32} color="#4CAF50" />
              <Text style={styles.actionText}>{t('home.actions.sickAnimals')}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => navigation.navigate('localisation')} style={[styles.actionButton, { backgroundColor: '#FFF3E0' }]}>
              <MaterialIcons name="location-on" size={32} color="#FF9800" />
              <Text style={styles.actionText}>{t('home.actions.map')}</Text>
            </TouchableOpacity>
          </View>

          {/* ARTICLES */}
          <View style={styles.articlesSection}>
            {articles.map((article) => (
              <TouchableOpacity key={article.id} style={styles.articleCard} onPress={() => Linking.openURL(article.lien)}>
                <View style={styles.articleHeader}>
                  <Image source={require('../../assets/images/veterinaire.jpeg')} style={styles.doctorAvatar} />
                  <View>
                    <Text style={styles.doctorName}>{article.auteur}</Text>
                    <Text style={styles.articleDate}>{article.date}</Text>
                  </View>
                </View>
                <Image source={article.image} style={styles.articleImage} />
                <View style={styles.articleContent}>
                  <Text style={styles.articleTitle}>{article.titre}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  
  // Styles pour le modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
    width: '90%',
    maxWidth: 400,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  modalIcon: {
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 15,
    textAlign: 'center',
  },
  modalMessage: {
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 25,
  },
  modalButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 12,
    paddingHorizontal: 50,
    borderRadius: 25,
    elevation: 2,
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: width * 0.05, paddingVertical: 15, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee', elevation: 4 },
  profileSection: { flexDirection: 'row', alignItems: 'center' },
  profileImage: { width: width * 0.12, height: width * 0.12, borderRadius: width * 0.06, marginRight: 12 },
  greeting: { fontSize: 16, color: '#666' },
  userName: { fontSize: 18, fontWeight: '600', color: '#000' },
  headerIcons: { flexDirection: 'row', alignItems: 'center' },
  notificationButton: { position: 'relative', marginRight: 15 },
  notificationBadge: { position: 'absolute', top: -5, right: -5, backgroundColor: '#F44336', borderRadius: 10, width: 20, height: 20, justifyContent: 'center', alignItems: 'center' },
  badgeText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  dashboardCard: { backgroundColor: '#D1E7D1', marginHorizontal: width * 0.05, marginVertical: 15, borderRadius: 20, padding: 20 },
  connectionAlert: {
    marginTop: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertIcon: {
    marginRight: 10,
    width: 24,
  },
  alertTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#000',
  },
  dashboardContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  progressContainer: { justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
  progressContent: { justifyContent: 'center', alignItems: 'center' },
  progressNumber: { fontSize: 32, fontWeight: 'bold', color: '#000' },
  progressLabel: { fontSize: 14, color: '#666', marginTop: 4 },
  statsContainer: { flex: 1, marginLeft: 20 },
  statItem: { marginBottom: 15 },
  statRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  statDot: { width: 12, height: 12, borderRadius: 6, marginRight: 10 },
  statNumber: { fontSize: 22, fontWeight: 'bold', color: '#000' },
  statLabel: { fontSize: 13, color: '#333', marginLeft: 22, marginTop: 2 },
  collarSection: { marginBottom: 15 },
  collarScrollView: { paddingLeft: width * 0.05 },
  collarScrollContainer: { paddingRight: width * 0.05 },
  collarCard: { backgroundColor: '#fff', borderRadius: 15, padding: 15, marginRight: 15, borderWidth: 0.5, borderColor: '#000' },
  collarHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  progressRing: { width: width * 0.13, height: width * 0.13, borderRadius: width * 0.065, justifyContent: 'center', alignItems: 'center', marginRight: 10, position: 'relative' },
  ringPercentage: { fontSize: 14, fontWeight: 'bold', color: '#000' },
  collarInfo: { flex: 1 },
  collarTitle: { fontSize: 16, fontWeight: '600', color: '#000' },
  collarId: { fontSize: 14, color: '#666' },
  collarStats: { marginTop: 10 },
  icon: { marginRight: 8, width: 20 },
  statValue: { fontSize: 11, color: '#333', flex: 1 },
  disconnectedBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: '#F44336',
    borderRadius: 10,
    width: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  seeMoreButton: { alignSelf: 'flex-end', paddingHorizontal: width * 0.05, paddingVertical: 5, marginRight: width * 0.05, marginBottom: 20 },
  seeMoreText: { fontSize: 14, color: '#28a745', textDecorationLine: 'underline' },
  actionButtons: { flexDirection: 'row', paddingHorizontal: width * 0.05, marginBottom: 20 },
  actionButton: { flex: 1, alignItems: 'center', paddingVertical: 20, marginHorizontal: 5, borderRadius: 15 },
  actionText: { fontSize: 14, color: '#333', fontWeight: '500' },
  articlesSection: { paddingHorizontal: width * 0.05, paddingBottom: 100 },
  articleCard: { backgroundColor: '#fff', borderRadius: 15, marginBottom: 20, overflow: 'hidden', elevation: 2 },
  articleHeader: { flexDirection: 'row', alignItems: 'center', padding: 10 },
  doctorAvatar: { width: 40, height: 40, borderRadius: 20, marginRight: 10 },
  doctorName: { fontSize: 16, fontWeight: 'bold', color: '#000' },
  articleDate: { fontSize: 12, color: '#666' },
  articleImage: { width: '100%', height: 180, borderRadius: 15 },
  articleContent: { padding: 10 },
  articleTitle: { fontSize: 16, fontWeight: 'bold', color: '#000' },
});