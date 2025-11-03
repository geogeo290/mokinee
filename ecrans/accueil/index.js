import React from 'react';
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
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Svg, { Circle } from 'react-native-svg';
import { useUserStore } from '../../store';
import { useNavigation } from '@react-navigation/native';

const { width } = Dimensions.get('window');

// Composant pour le cercle de progression
const ProgressCircle = ({ size = width * 0.3, strokeWidth = 10, progress1 = 30, progress2 = 70, color1 = '#F0B138', color2 = '#8D6E63' }) => {
  const radius = (size - strokeWidth) / 2;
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
        <Text style={styles.progressNumber}>10</Text>
        <Text style={styles.progressLabel}>Animaux</Text>
      </View>
    </View>
  );
};

// Composant pour les colliers
const CollarProgressRing = ({ size, strokeWidth = 4, percentage, color }) => {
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
    </View>
  );
};

export function Accueil() {
  const user = useUserStore((state) => state.user);
  const navigation = useNavigation();

  const colliersData = [
    { id: 1, percentage: 19, percentageColor: '#F44336', collarId: 'auccun signal', heartRate: ' -- bpm', temperature: '-- °c', activity: '--', activityColor: '#4CAF50', location: '---' },
    { id: 2, percentage: 72, percentageColor: '#4CAF50', collarId: 'n°453tfre67', heartRate: '75 bpm', temperature: '38°c', activity: 'Inactif', activityColor: '#999', location: 'Extrême-Nord, Maroua' },
    { id: 3, percentage: 45, percentageColor: '#FF9800', collarId: 'n°789abc12', heartRate: '82 bpm', temperature: '39°c', activity: 'Actif', activityColor: '#4CAF50', location: 'Centre, Yaoundé' },
    { id: 4, percentage: 90, percentageColor: '#2196F3', collarId: 'n°654def34', heartRate: '68 bpm', temperature: '37°c', activity: 'Repos', activityColor: '#FFC107', location: 'Littoral, Douala' },
    { id: 5, percentage: 25, percentageColor: '#F44336', collarId: 'n°321ghi56', heartRate: '95 bpm', temperature: '40°c', activity: 'Actif', activityColor: '#4CAF50', location: 'Ouest, Bafoussam' },
  ];

  const articles = [
    {
      id: 1,
      auteur: 'Dr. Amina Ndongo',
      date: '12 octobre 2025',
      titre: 'Fièvre aphteuse : signes précoces et mesures de prévention chez les bovins',
      image: require('../../assets/images/article1.jpeg'),
      lien: 'https://www.youtube.com/watch?v=58wMtwB8Bmw', // Fièvre aphteuse (UE)
    },
    {
      id: 2,
      auteur: 'UMASH',
      date: '20 septembre 2025',
      titre: 'Zoonoses bovines : comprendre les risques de transmission à l’homme',
      image: require('../../assets/images/article2.jpeg'),
      lien: 'https://www.youtube.com/watch?v=J99eNiHmYh8', // Zoonotic diseases
    },
    {
      id: 3,
      auteur: 'MINEPIA CAMEROUN TV',
      date: "il y a 6 ans",
      titre: 'vaccination contre la peste des ruminants au Nord CRTV',
      image: require('../../assets/images/article3.jpeg'),
      lien: 'https://youtu.be/4vEruoqNq4M?si=aGgifh0TVvb2O_zi', // FAO - Peste bovine
    },
  ];

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <View style={styles.container}>
        
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.profileSection}>
            <TouchableOpacity onPress={() => navigation.navigate('profil')}>
              <Image source={require('../../assets/images/veterinaire.jpeg')} style={styles.profileImage} />
            </TouchableOpacity>
            <View>
              <Text style={styles.greeting}>Salut</Text>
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
              <ProgressCircle size={width * 0.3} strokeWidth={10} progress1={300} progress2={70} color2="#F0B138" color1="#8D6E63" />
              <View style={styles.statsContainer}>
                <View style={styles.statItem}>
                  <View style={styles.statRow}>
                    <View style={[styles.statDot, { backgroundColor: '#000' }]} />
                    <Text style={styles.statNumber}>10</Text>
                  </View>
                  <Text style={styles.statLabel}>Animaux sous surveillance</Text>
                </View>
                <View style={styles.statItem}>
                  <View style={styles.statRow}>
                    <View style={[styles.statDot, { backgroundColor: '#F0B138' }]} />
                    <Text style={styles.statNumber}>07</Text>
                  </View>
                  <Text style={styles.statLabel}>Sains mais à surveiller de près.</Text>
                </View>
                <TouchableOpacity onPress={() => navigation.navigate('history')} style={styles.statItem}>
                  <View style={styles.statRow}>
                    <View style={[styles.statDot, { backgroundColor: '#8D6E63' }]} />
                    <Text style={styles.statNumber}>03</Text>
                    <MaterialIcons name="chevron-right" size={20} color="#666" style={{ position: 'absolute', right: 0 }} />
                  </View>
                  <Text style={styles.statLabel}>cas confirmés (malades)</Text>
                </TouchableOpacity>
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
                      <CollarProgressRing size={width * 0.13} strokeWidth={4} percentage={collier.percentage} color={collier.percentageColor} />
                    </View>
                    <View style={styles.collarInfo}>
                      <Text style={styles.collarTitle}>Collier</Text>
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
            <Text style={styles.seeMoreText}>Voir plus</Text>
          </TouchableOpacity>

          {/* Boutons actions */}
          <View style={styles.actionButtons}>
            <TouchableOpacity style={[styles.actionButton, { backgroundColor: '#FFF3E0' }]} onPress={() => navigation.navigate('prediagnostic')}>
              <MaterialIcons name="device-hub" size={32} color="#FF9800" />
              <Text style={styles.actionText}>Mokine IA</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => navigation.navigate('carnets')} style={[styles.actionButton, { backgroundColor: '#E8F5E8' }]}>
              <MaterialIcons name="menu-book" size={32} color="#4CAF50" />
              <Text style={styles.actionText}>Animaux Malades</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => navigation.navigate('localisation')} style={[styles.actionButton, { backgroundColor: '#FFF3E0' }]}>
              <MaterialIcons name="location-on" size={32} color="#FF9800" />
              <Text style={styles.actionText}>Map</Text>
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
  scrollView: { flex: 1 },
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
  dashboardContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  progressContainer: { justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
  progressContent: { justifyContent: 'center', alignItems: 'center' },
  progressNumber: { fontSize: 28, fontWeight: 'bold', color: '#000' },
  progressLabel: { fontSize: 14, color: '#666' },
  statsContainer: { flex: 1, marginLeft: 20 },
  statItem: { marginBottom: 8 },
  statRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  statDot: { width: 10, height: 10, borderRadius: 5, marginRight: 8 },
  statNumber: { fontSize: 18, fontWeight: 'bold', color: '#000' },
  statLabel: { fontSize: 14, color: '#333', flex: 1, marginLeft: 18 },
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

