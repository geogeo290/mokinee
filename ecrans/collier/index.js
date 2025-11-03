import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Modal,
  TextInput,
  Dimensions,
  Platform,
} from 'react-native';
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";


export function MesColliers() {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCollierNumber, setNewCollierNumber] = useState('');
  const navigation = useNavigation();
  const { width, height } = Dimensions.get('window'); // récupère taille écran

  const collierData = [
    {
      id: 1,
      numero: '5546JFHY4',
      date: '02/09/2025 12h30',
      location: 'Extreme nord, maroua',
      frequenceCardiaque: '75bpm',
      temperature: '38°c',
      activite: 'Actif',
      batteryLevel: 19,
      status: 'active',
      showDetails: true,
    },
    {
      id: 2,
      numero: '5546JFHY4',
      date: '02/09/2025 12h30',
      location: 'Extreme nord, maroua',
      frequenceCardiaque: '40bpm',
      temperature: '48°c',
      activite: 'inactif',
      batteryLevel: 72,
      status: 'inactive',
      showDetails: true,
    },
    {
      id: 3,
      numero: '5546JFHY4',
      date: '',
      location: 'Extreme nord, maroua',
      frequenceCardiaque: '',
      temperature: '',
      activite: '',
      batteryLevel: 0,
      status: 'disconnected',
      showDetails: false,
    },
  ];

  const BatteryIndicator = ({ level, status }) => {
    let color = '#4CAF50';
    if (level < 30) color = '#F44336';
    else if (level < 70) color = '#FF9800';

    if (status === 'disconnected') {
      return (
        <View>
          <Text style={{ fontSize: 12, color: '#F44336' }}>🚫</Text>
        </View>
      );
    }

    return (
      <View style={styles.batteryContainer}>
        <View style={[styles.batteryCircle, { borderColor: color }]}>
          <Text style={[styles.batteryText, { color }]}>{level}%</Text>
        </View>
      </View>
    );
  };

  const CollierCard = ({ collier }) => (
    <View style={[styles.card, { width: width - 30 }]}>
      <Image
        source={require('../../assets/images/eleveur.jpeg')}
        style={styles.animalImage}
        resizeMode="cover"
      />

      <View style={styles.cardContent}>
        <View style={styles.cardHeader}>
          <View style={styles.headerLeft}>
            <Text style={styles.collierNumber}>Collier n°{collier.numero}</Text>
            {collier.date && <Text style={styles.date}>{collier.date}</Text>}
            <View style={styles.locationContainer}>
              <Text style={styles.locationIcon}>📍</Text>
              <Text style={styles.location}>{collier.location}</Text>
            </View>
          </View>
          <BatteryIndicator level={collier.batteryLevel} status={collier.status} />
        </View>

        {collier.status === 'disconnected' ? (
          <View style={styles.disconnectedStatus}>
            <Text style={styles.disconnectedText}>Non connecté</Text>
            <Text style={styles.disconnectedSymbol}>🚫</Text>
          </View>
        ) : (
          <View style={styles.dataContainer}>
            <View style={styles.dataRow}>
              <Text style={styles.dataLabel}>Fréquence cardiaque</Text>
              <Text
                style={[
                  styles.dataValue,
                  collier.status === 'inactive' ? styles.inactiveValue : styles.activeValue,
                ]}
              >
                {collier.frequenceCardiaque}
              </Text>
            </View>

            <View style={styles.dataRow}>
              <Text style={styles.dataLabel}>Température</Text>
              <Text
                style={[
                  styles.dataValue,
                  collier.status === 'inactive' ? styles.inactiveValue : styles.activeValue,
                ]}
              >
                {collier.temperature}
              </Text>
            </View>

            <View style={styles.dataRow}>
              <Text style={styles.dataLabel}>Activité</Text>
              <Text
                style={[
                  styles.dataValue,
                  collier.status === 'inactive' ? styles.inactiveValue : styles.activeValue,
                ]}
              >
                {collier.activite}
              </Text>
            </View>

            {collier.showDetails && (
              <View style={styles.detailsRow}>
                <TouchableOpacity style={styles.detailsButton}>
                  <Text style={styles.detailsText}>Détails</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => navigation.navigate('add')}
                  style={styles.detailsPlusButton}
                >
                  <Text style={styles.detailsPlusText}>+</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#FFFFFF" barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
          activeOpacity={0.8}
        >
          <MaterialCommunityIcons name="arrow-left" size={24} color="#fff" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Mes colliers</Text>

        <TouchableOpacity
          style={styles.headerAddButton}
          onPress={() => setShowAddModal(true)}
        >
          <Text style={styles.headerAddText}>+</Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {collierData.map((collier) => (
          <CollierCard key={collier.id} collier={collier} />
        ))}
      </ScrollView>

      {/* Modal */}
      <Modal
        visible={showAddModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowAddModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.inputContainer}>
              <Text style={styles.inputIcon}>#</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Entrez le numéro du collier"
                value={newCollierNumber}
                onChangeText={setNewCollierNumber}
                placeholderTextColor="#999999"
              />
            </View>

            <TouchableOpacity
              style={styles.addButton2}
              onPress={() => {
                console.log('Nouveau collier:', newCollierNumber);
                setNewCollierNumber('');
                setShowAddModal(false);
              }}
            >
              <Text style={styles.addButtonText2}>Ajouter</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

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
    paddingVertical: 12,
    paddingHorizontal: 15,
    backgroundColor: '#FFFFFF',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#0a7b46',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backArrow: { color: '#FFFFFF', fontSize: 18, fontWeight: 'bold' },
  headerTitle: { fontSize: 22, fontWeight: 'bold', color: '#000000' },
  headerAddButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#0a7b46',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerAddText: { color: '#FFFFFF', fontSize: 22, fontWeight: 'bold' },
  scrollView: { flex: 1, paddingHorizontal: 10 },
  card: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 20,
    padding: 15,
    elevation: 3,
    alignSelf: 'center',
  },
  animalImage: { width: 80, height: 80, borderRadius: 8, marginRight: 15 },
  cardContent: { flex: 1 },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  headerLeft: { flex: 1, gap: 5 },
  collierNumber: { fontSize: 16, fontWeight: 'bold', color: '#000000' },
  date: { fontSize: 12, color: '#999999' },
  locationContainer: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  locationIcon: { fontSize: 12, marginRight: 5, color: '#4CAF50' },
  location: { fontSize: 12, color: '#666666' },
  batteryContainer: { justifyContent: 'center', alignItems: 'center' },
  batteryCircle: {
    width: 45,
    height: 45,
    borderRadius: 25,
    borderWidth: 3,
    justifyContent: 'center',
    alignItems: 'center',
  },
  batteryText: { fontSize: 12, fontWeight: 'bold' },
  disconnectedStatus: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  disconnectedText: { fontSize: 14, color: '#F44336', fontWeight: '500' },
  disconnectedSymbol: { marginLeft: 10, fontSize: 14 },
  dataContainer: { marginTop: 10, gap: 10 },
  dataRow: { flexDirection: 'row', justifyContent: 'space-between' },
  dataLabel: { fontSize: 13, color: '#999999' },
  dataValue: { fontSize: 13, fontWeight: '500' },
  activeValue: { color: '#000000' },
  inactiveValue: { color: '#F44336' },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  detailsButton: { flexDirection: 'row', alignItems: 'center' },
  detailsText: { fontSize: 14, color: '#0a7b46', textDecorationLine: 'underline' },
  detailsPlusButton: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#0a7b46',
    justifyContent: 'center',
    alignItems: 'center',
  },
  detailsPlusText: { color: '#FFFFFF', fontWeight: 'bold' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 20,
    width: '90%',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#CCCCCC',
    borderRadius: 10,
    paddingHorizontal: 10,
    marginBottom: 20,
  },
  inputIcon: { fontSize: 18, color: '#999999', marginRight: 8 },
  textInput: { flex: 1, fontSize: 16, color: '#000000' },
  addButton2: {
    backgroundColor: '#0a7b46',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  addButtonText2: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
});
