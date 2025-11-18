import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  SafeAreaView,
  ScrollView,
  Image,
  Dimensions,
  Platform,
  Alert,
  Linking,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useUserStore } from '../../store';
import { API_URL } from '@env';
import { useTranslation } from 'react-i18next';

const { width, height } = Dimensions.get('window');

const isSmallDevice = height < 700;
const isTinyDevice = height < 600;
const isTablet = width > 600;

const scale = width / 375;
const normalize = (size) => {
  const newSize = size * scale;
  return Platform.OS === 'ios' ? Math.round(newSize) : Math.round(newSize) - 2;
};

export function Detailvet() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const route = useRoute();
  const { animal } = route.params;
  
  const token = useUserStore((state) => state.token);
  const [updating, setUpdating] = useState(false);

  const defaultAnimalImage = require('../../assets/images/boeufs.jpg');

  const getEtatColor = (etat) => {
    switch(etat?.toLowerCase()) {
      case 'malade': return '#d32f2f';
      case 'en traitement': return '#f57c00';
      case 'guéri': return '#2e7d32';
      default: return '#757575';
    }
  };

  const translateEtat = (etat) => {
    switch(etat?.toLowerCase()) {
      case 'malade': return t('detail_vet_screen.status_section.status_malade');
      case 'en traitement': return t('detail_vet_screen.status_section.status_en_traitement');
      case 'guéri': return t('detail_vet_screen.status_section.status_gueri');
      default: return t('detail_vet_screen.status_section.status_undefined');
    }
  };

  const updateEtat = async (nouvelEtat) => {
    const translatedEtat = translateEtat(nouvelEtat);

    Alert.alert(
      t('detail_vet_screen.alerts.update_title'),
      t('detail_vet_screen.alerts.update_message', { nouvelEtat: translatedEtat }),
      [
        { text: t('detail_vet_screen.alerts.cancel'), style: 'cancel' },

        {
          text: t('detail_vet_screen.alerts.confirm'),
          onPress: async () => {
            try {
              setUpdating(true);

              const response = await fetch(`${API_URL}/mes-animaux-malades/modifier-etat`, {
                method: 'POST',
                headers: {
                  'Authorization': `Bearer ${token}`,
                  'Accept': 'application/json',
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  id: animal.id,
                  etat: nouvelEtat
                }),
              });

              const data = await response.json();

              if (data.statut === 200) {
                Alert.alert(
                  t('detail_vet_screen.alerts.success_title'),
                  t('detail_vet_screen.alerts.success_message'),
                  [{ text: 'OK', onPress: () => navigation.goBack() }]
                );
              } else {
                Alert.alert(
                  t('detail_vet_screen.alerts.error_title'),
                  data.message || t('detail_vet_screen.alerts.update_error_default')
                );
              }

            } catch (error) {
              console.error('Erreur:', error);
              Alert.alert(
                t('detail_vet_screen.alerts.error_title'),
                t('detail_vet_screen.alerts.network_error')
              );
            } finally {
              setUpdating(false);
            }
          }
        }
      ]
    );
  };

  const handleCall = () => {
    if (animal.eleveur?.telephone) {
      const phoneNumber = `tel:${animal.eleveur.telephone}`;
      Linking.canOpenURL(phoneNumber).then((supported) => {
        if (supported) Linking.openURL(phoneNumber);
        else Alert.alert(t('detail_vet_screen.alerts.error_title'), t('detail_vet_screen.alerts.call_error'));
      });
    }
  };

  const handleLocation = () => {
    if (animal.eleveur?.commune) {
      const address = encodeURIComponent(`${animal.eleveur.commune}, ${animal.eleveur.region || 'Cameroun'}`);
      const url = Platform.select({
        ios: `maps://app?q=${address}`,
        android: `geo:0,0?q=${address}`,
      });
      Linking.canOpenURL(url).then((supported) => {
        supported ? Linking.openURL(url)
        : Alert.alert(t('detail_vet_screen.alerts.error_title'), t('detail_vet_screen.alerts.map_error'));
      });
    }
  };

  const handleViewCarnet = () => {
    navigation.navigate('CarnetMedical', {
      animalId: animal.id,
      eleveurId: animal.eleveur_id
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={isTablet ? 28 : 24} color="#fff" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>
          {t('detail_vet_screen.header_title')}
        </Text>

        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content}>
        <Image source={defaultAnimalImage} style={styles.animalImage} />

        <View style={styles.mainInfoCard}>
          <Text style={styles.animalName}>{animal.especeAnimale}</Text>

          {animal.codeUnique && (
            <View style={styles.codeContainer}>
              <Icon name="qr-code" size={normalize(18)} color="#2e7d32" />
              <Text style={styles.codeText}>
                {t('detail_vet_screen.main_info.code_label')}: {animal.codeUnique}
              </Text>
            </View>
          )}

          <View style={styles.infoRow}>
            <Icon name="wc" size={normalize(20)} color="#666" />
            <Text style={styles.infoLabel}>
              {t('detail_vet_screen.main_info.sex_label')}:
            </Text>
            <Text style={styles.infoValue}>
              {animal.sexe === 'M'
                ? t('detail_vet_screen.main_info.sex_male')
                : t('detail_vet_screen.main_info.sex_female')}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Icon name="event" size={normalize(20)} color="#666" />
            <Text style={styles.infoLabel}>
              {t('detail_vet_screen.main_info.added_on_label')}:
            </Text>
            <Text style={styles.infoValue}>
              {new Date(animal.created_at).toLocaleDateString('fr-FR')}
            </Text>
          </View>
        </View>

        {/* === SECTION ÉTAT === */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>
            {t('detail_vet_screen.status_section.title')}
          </Text>

          <View style={[
            styles.etatBadgeLarge,
            { backgroundColor: `${getEtatColor(animal.etat)}15` }
          ]}>
            <View style={[
              styles.etatDotLarge,
              { backgroundColor: getEtatColor(animal.etat) }
            ]} />

            <Text style={[
              styles.etatTextLarge,
              { color: getEtatColor(animal.etat) }
            ]}>
              {translateEtat(animal.etat)}
            </Text>
          </View>

          <Text style={styles.changeEtatLabel}>
            {t('detail_vet_screen.status_section.change_label')}
          </Text>

          <View style={styles.etatButtonsContainer}>

            <TouchableOpacity
              style={[styles.etatButton, styles.etatButtonRed]}
              onPress={() => updateEtat('malade')}
              disabled={updating}
            >
              <Text style={styles.etatButtonText}>
                {t('detail_vet_screen.status_section.status_malade')}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.etatButton, styles.etatButtonOrange]}
              onPress={() => updateEtat('en traitement')}
              disabled={updating}
            >
              <Text style={styles.etatButtonText}>
                {t('detail_vet_screen.status_section.status_en_traitement')}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.etatButton, styles.etatButtonGreen]}
              onPress={() => updateEtat('guéri')}
              disabled={updating}
            >
              <Text style={styles.etatButtonText}>
                {t('detail_vet_screen.status_section.status_gueri')}
              </Text>
            </TouchableOpacity>

          </View>
        </View>

        {/* === SYMPTÔMES === */}
        {animal.symptome && (
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>
              {t('detail_vet_screen.symptoms_section.title')}
            </Text>

            <View style={styles.symptomeBox}>
              <Icon name="healing" size={normalize(20)} color="#d32f2f" />
              <Text style={styles.symptomeText}>{animal.symptome}</Text>
            </View>
          </View>
        )}

        {/* === INFORMATIONS ÉLEVEUR === */}
        {animal.eleveur && (
          <View style={styles.sectionCard}>

            <Text style={styles.sectionTitle}>
              {t('detail_vet_screen.breeder_section.title')}
            </Text>

            {/* Nom */}
            <View style={styles.eleveurInfoRow}>
              <Icon name="person" size={normalize(22)} color="#2e7d32" />
              <View style={styles.eleveurTextContainer}>
                <Text style={styles.eleveurLabel}>
                  {t('detail_vet_screen.breeder_section.full_name')}
                </Text>
                <Text style={styles.eleveurValue}>
                  {animal.eleveur.nom} {animal.eleveur.prenom || ''}
                </Text>
              </View>
            </View>

            {/* Téléphone */}
            {animal.eleveur.telephone && (
              <TouchableOpacity style={styles.eleveurInfoRow} onPress={handleCall}>
                <Icon name="phone" size={normalize(22)} color="#2e7d32" />
                <View style={styles.eleveurTextContainer}>
                  <Text style={styles.eleveurLabel}>
                    {t('detail_vet_screen.breeder_section.phone')}
                  </Text>
                  <Text style={[styles.eleveurValue, styles.linkText]}>
                    {animal.eleveur.telephone}
                  </Text>
                </View>
              </TouchableOpacity>
            )}

            {/* Email */}
            {animal.eleveur.email && (
              <View style={styles.eleveurInfoRow}>
                <Icon name="email" size={normalize(22)} color="#2e7d32" />
                <View style={styles.eleveurTextContainer}>
                  <Text style={styles.eleveurLabel}>
                    {t('detail_vet_screen.breeder_section.email')}
                  </Text>
                  <Text style={styles.eleveurValue}>{animal.eleveur.email}</Text>
                </View>
              </View>
            )}

            {/* Localisation — CORRIGÉ */}
            {(animal.eleveur.commune || animal.eleveur.region) && (
              <TouchableOpacity style={styles.eleveurInfoRow} onPress={handleLocation}>
                <Icon name="location-on" size={normalize(22)} color="#2e7d32" />

                <View style={styles.eleveurTextContainer}>
                  <Text style={styles.eleveurLabel}>
                    {t('detail_vet_screen.breeder_section.location')}
                  </Text>

                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Text style={styles.eleveurValue}>{animal.eleveur.commune}</Text>

                    {animal.eleveur.region && (
                      <Text style={styles.eleveurValue}> {animal.eleveur.region}</Text>
                    )}
                  </View>
                </View>

              </TouchableOpacity>
            )}

          </View>
        )}

        {/* === ACTIONS === */}
        <View style={styles.actionButtonsContainer}>
          {animal.eleveur?.telephone && (
            <TouchableOpacity style={styles.actionButton} onPress={handleCall}>
              <Icon name="phone" size={normalize(28)} color="#2e7d32" />
              <Text style={styles.actionButtonText}>
                {t('detail_vet_screen.actions.call')}
              </Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('consultation', { animal })}
          >
            <Icon name="add-circle" size={normalize(28)} color="#2e7d32" />
            <Text style={styles.actionButtonText}>
              {t('detail_vet_screen.actions.consult')}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>
    </SafeAreaView>
  );
}

/* === STYLES === */

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#f5f5f5',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    paddingHorizontal: isTablet ? width * 0.05 : 16,
    paddingVertical: isTinyDevice ? 10 : 12,
    elevation: 2,
  },
  backButton: {
    backgroundColor: '#2e7d32',
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholder: { width: 40 },
  headerTitle: {
    fontSize: normalize(20),
    fontWeight: '600',
    color: '#000',
    flex: 1,
    textAlign: 'center',
  },
  content: { flex: 1 },
  animalImage: {
    width: '100%',
    height: isTablet ? 350 : 250,
    resizeMode: 'cover',
  },
  mainInfoCard: {
    backgroundColor: '#fff',
    margin: 16,
    padding: 16,
    borderRadius: 12,
  },
  animalName: {
    fontSize: normalize(24),
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
    textAlign: 'center',
  },
  codeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#e8f5e9',
    padding: 10,
    borderRadius: 8,
    marginBottom: 16,
  },
  codeText: {
    fontSize: normalize(16),
    fontWeight: '600',
    color: '#2e7d32',
    marginLeft: 8,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  infoLabel: {
    fontSize: normalize(14),
    color: '#666',
    marginLeft: 12,
    flex: 1,
  },
  infoValue: {
    fontSize: normalize(14),
    color: '#333',
    fontWeight: '600',
  },
  sectionCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
  },
  sectionTitle: {
    fontSize: normalize(18),
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  etatBadgeLarge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 20,
    marginBottom: 16,
  },
  etatDotLarge: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 10,
  },
  etatTextLarge: {
    fontSize: normalize(16),
    fontWeight: 'bold',
  },
  changeEtatLabel: {
    fontSize: normalize(14),
    color: '#666',
    marginBottom: 10,
  },
  etatButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  etatButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  etatButtonRed: {
    backgroundColor: '#ffebee',
    borderWidth: 1,
    borderColor: '#d32f2f',
  },
  etatButtonOrange: {
    backgroundColor: '#fff3e0',
    borderWidth: 1,
    borderColor: '#f57c00',
  },
  etatButtonGreen: {
    backgroundColor: '#e8f5e9',
    borderWidth: 1,
    borderColor: '#2e7d32',
  },
  etatButtonText: {
    fontSize: normalize(12),
    fontWeight: '600',
    color: '#333',
  },
  symptomeBox: {
    flexDirection: 'row',
    backgroundColor: '#fff3e0',
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#d32f2f',
  },
  symptomeText: {
    fontSize: normalize(14),
    color: '#333',
    marginLeft: 12,
    lineHeight: 20,
  },
  eleveurInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  eleveurTextContainer: { flex: 1, marginLeft: 12 },
  eleveurLabel: { fontSize: normalize(12), color: '#999', marginBottom: 4 },
  eleveurValue: { fontSize: normalize(14), color: '#333', fontWeight: '500' },
  linkText: { color: 'black' },

  actionButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    margin: 16,
    gap: 12,
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  actionButtonText: {
    fontSize: normalize(12),
    color: '#333',
    marginTop: 8,
    fontWeight: '600',
  },
  bottomPadding: { height: 20 },
});

