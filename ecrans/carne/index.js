import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Modal,
  Alert,
  Platform,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTranslation } from 'react-i18next';

export function Carne() {
  const { t } = useTranslation();
  const [isConnected, setIsConnected] = useState(false);
  const [cattleId, setCattleId] = useState('');
  const [cattleType, setCattleType] = useState('cow');
  const [showIdModal, setShowIdModal] = useState(false);
  const [showDisconnectModal, setShowDisconnectModal] = useState(false);
  const [data, setData] = useState({
    temperature: 38.5,
    heartRate: 70,
    activityLevel: 'medium',
    rumination: true,
    position: { lat: 4.0511, lng: 9.7679 },
    timestamp: new Date(),
    heatDetection: false
  });

  // Simulation de réception de données en temps réel
  useEffect(() => {
    if (!isConnected) return;

    const interval = setInterval(() => {
      const activity = ['low', 'medium', 'high'][Math.floor(Math.random() * 3)];
      const temp = (37.5 + Math.random() * 2.5).toFixed(1);
      
      setData(prev => ({
        temperature: parseFloat(temp),
        heartRate: Math.floor(60 + Math.random() * 40),
        activityLevel: activity,
        rumination: Math.random() > 0.3,
        position: {
          lat: (4.0511 + (Math.random() - 0.5) * 0.01).toFixed(6),
          lng: (9.7679 + (Math.random() - 0.5) * 0.01).toFixed(6)
        },
        timestamp: new Date(),
        heatDetection: activity === 'high' && temp > 39
      }));
    }, 3000);

    return () => clearInterval(interval);
  }, [isConnected]);

  const handleConnectClick = () => {
    if (!isConnected && !cattleId) {
      setShowIdModal(true);
    } else if (isConnected) {
      setShowDisconnectModal(true);
    }
  };

  const handleConnect = () => {
    if (cattleId.trim()) {
      setIsConnected(true);
      setShowIdModal(false);
      Alert.alert(t('collar.connection.success'), t('collar.connection.successMessage'));
    } else {
      Alert.alert(t('collar.connection.error'), t('collar.connection.enterIdFirst'));
    }
  };

  const handleDisconnect = () => {
    setIsConnected(false);
    setShowDisconnectModal(false);
    Alert.alert(t('collar.connection.disconnected'), t('collar.connection.disconnectedMessage'));
  };

  const isAbnormal = () => {
    return data.temperature > 40 || data.temperature < 37.5 || 
           data.heartRate > 90 || data.heartRate < 50 ||
           (data.activityLevel === 'low' && !data.rumination);
  };

  const getActivityColor = (level) => {
    const colors = { 
      low: '#2196F3', 
      medium: '#4CAF50', 
      high: '#F44336' 
    };
    return colors[level] || '#999';
  };

  const getStatusColor = () => {
    return isAbnormal() ? '#F44336' : '#4CAF50';
  };

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#1e7c21" />
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <MaterialCommunityIcons name="cow" size={28} color="#fff" />
          <Text style={styles.headerTitle}>{t('collar.app.title')}</Text>
          <View style={[styles.statusBadge, { backgroundColor: isConnected ? '#4CAF50' : '#999' }]}>
            <View style={[styles.statusDot, isConnected && styles.statusDotPulse]} />
            <Text style={styles.statusText}>
              {isConnected ? t('collar.connection.connected') : t('collar.connection.disconnected')}
            </Text>
          </View>
        </View>

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {/* Cattle Info Section */}
          {cattleId && (
            <View style={styles.cattleSection}>
              <View style={styles.cattleHeader}>
                <MaterialCommunityIcons name="tag" size={24} color="#1e7c21" />
                <View style={styles.cattleInfo}>
                  <Text style={styles.cattleLabel}>{t('collar.cattle.id')}</Text>
                  <Text style={styles.cattleId}>{cattleId}</Text>
                </View>
                <View style={styles.cattleTypeContainer}>
                  <Text style={styles.cattleType}>{t(`collar.cattle.types.${cattleType}`)}</Text>
                </View>
              </View>
            </View>
          )}

          {/* Connection Button */}
          <View style={styles.section}>
            <TouchableOpacity 
              style={[styles.connectButton, isConnected && styles.disconnectButton]}
              onPress={handleConnectClick}
            >
              <MaterialIcons 
                name={isConnected ? "bluetooth-connected" : "bluetooth"} 
                size={24} 
                color="#fff" 
              />
              <Text style={styles.connectButtonText}>
                {isConnected ? t('collar.connection.disconnect') : t('collar.connection.connect')}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Health Alerts */}
          {isConnected && isAbnormal() && (
            <View style={styles.alertSection}>
              <View style={styles.alertHeader}>
                <MaterialIcons name="warning" size={24} color="#F44336" />
                <Text style={styles.alertTitle}>{t('collar.alerts.title')}</Text>
              </View>
              <Text style={styles.alertMessage}>{t('collar.alerts.abnormalValues')}</Text>
            </View>
          )}

          {/* Heat Detection Alert */}
          {isConnected && data.heatDetection && cattleType === 'cow' && (
            <View style={[styles.alertSection, styles.heatAlert]}>
              <View style={styles.alertHeader}>
                <MaterialCommunityIcons name="fire" size={24} color="#FF9800" />
                <Text style={[styles.alertTitle, { color: '#FF9800' }]}>
                  {t('collar.alerts.heatDetection')}
                </Text>
              </View>
              <Text style={[styles.alertMessage, { color: '#FF9800' }]}>
                {t('collar.alerts.potentialHeat')}
              </Text>
            </View>
          )}

          {/* Data Cards */}
          {isConnected ? (
            <>
              {/* Temperature Card */}
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>{t('collar.metrics.vitalSigns')}</Text>
                </View>
                <View style={styles.sectionContent}>
                  <View style={styles.dataCard}>
                    <View style={styles.dataHeader}>
                      <View style={[styles.iconContainer, { backgroundColor: '#FFE0B2' }]}>
                        <MaterialCommunityIcons name="thermometer" size={24} color="#FF9800" />
                      </View>
                      <Text style={styles.dataLabel}>{t('collar.metrics.temperature')}</Text>
                    </View>
                    <Text style={styles.dataValue}>{data.temperature}°C</Text>
                    <Text style={[styles.dataStatus, { color: (data.temperature > 40 || data.temperature < 37.5) ? '#F44336' : '#4CAF50' }]}>
                      {(data.temperature > 40 || data.temperature < 37.5) ? t('collar.status.alert') : t('collar.status.normal')}
                    </Text>
                  </View>

                  {/* Heart Rate Card */}
                  <View style={[styles.dataCard, styles.borderTop]}>
                    <View style={styles.dataHeader}>
                      <View style={[styles.iconContainer, { backgroundColor: '#FFCDD2' }]}>
                        <MaterialCommunityIcons name="heart-pulse" size={24} color="#F44336" />
                      </View>
                      <Text style={styles.dataLabel}>{t('collar.metrics.heartRate')}</Text>
                    </View>
                    <Text style={styles.dataValue}>{data.heartRate} {t('collar.metrics.bpm')}</Text>
                    <Text style={[styles.dataStatus, { color: (data.heartRate > 90 || data.heartRate < 50) ? '#F44336' : '#4CAF50' }]}>
                      {(data.heartRate > 90 || data.heartRate < 50) ? t('collar.status.alert') : t('collar.status.normal')}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Activity Section */}
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>{t('collar.metrics.activity')}</Text>
                </View>
                <View style={styles.sectionContent}>
                  {/* Activity Level */}
                  <View style={styles.dataCard}>
                    <View style={styles.dataHeader}>
                      <View style={[styles.iconContainer, { backgroundColor: '#C8E6C9' }]}>
                        <MaterialCommunityIcons name="run" size={24} color="#4CAF50" />
                      </View>
                      <Text style={styles.dataLabel}>{t('collar.metrics.activityLevel')}</Text>
                    </View>
                    <Text style={[styles.dataValue, { color: getActivityColor(data.activityLevel) }]}>
                      {t(`collar.activity.${data.activityLevel}`)}
                    </Text>
                    <View style={styles.progressBar}>
                      <View 
                        style={[
                          styles.progressFill, 
                          { 
                            width: data.activityLevel === 'low' ? '33%' : data.activityLevel === 'medium' ? '66%' : '100%',
                            backgroundColor: getActivityColor(data.activityLevel)
                          }
                        ]} 
                      />
                    </View>
                  </View>

                  {/* Rumination */}
                  <View style={[styles.dataCard, styles.borderTop]}>
                    <View style={styles.dataHeader}>
                      <View style={[styles.iconContainer, { backgroundColor: '#E1BEE7' }]}>
                        <MaterialCommunityIcons name="food-apple" size={24} color="#9C27B0" />
                      </View>
                      <Text style={styles.dataLabel}>{t('collar.metrics.rumination')}</Text>
                    </View>
                    <View style={styles.ruminationContainer}>
                      <View style={[styles.ruminationDot, data.rumination && styles.ruminationDotActive]} />
                      <Text style={[styles.dataValue, { color: data.rumination ? '#4CAF50' : '#999' }]}>
                        {data.rumination ? t('collar.metrics.active') : t('collar.metrics.inactive')}
                      </Text>
                    </View>
                    <Text style={[styles.dataStatus, { color: data.rumination ? '#4CAF50' : '#F44336' }]}>
                      {data.rumination ? t('collar.status.normal') : t('collar.status.alert')}
                    </Text>
                  </View>
                </View>
              </View>

              {/* GPS Section */}
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>{t('collar.metrics.location')}</Text>
                </View>
                <View style={styles.sectionContent}>
                  <View style={styles.dataCard}>
                    <View style={styles.dataHeader}>
                      <View style={[styles.iconContainer, { backgroundColor: '#BBDEFB' }]}>
                        <MaterialIcons name="location-on" size={24} color="#2196F3" />
                      </View>
                      <Text style={styles.dataLabel}>{t('collar.metrics.gpsPosition')}</Text>
                    </View>
                    <View style={styles.gpsContainer}>
                      <View style={styles.gpsRow}>
                        <Text style={styles.gpsLabel}>{t('collar.map.latitude')}:</Text>
                        <Text style={styles.gpsValue}>{data.position.lat}</Text>
                      </View>
                      <View style={styles.gpsRow}>
                        <Text style={styles.gpsLabel}>{t('collar.map.longitude')}:</Text>
                        <Text style={styles.gpsValue}>{data.position.lng}</Text>
                      </View>
                    </View>
                    <TouchableOpacity style={styles.mapButton}>
                      <MaterialIcons name="map" size={20} color="#fff" />
                      <Text style={styles.mapButtonText}>{t('collar.map.viewOnMap')}</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>

              {/* Last Update */}
              <View style={styles.timestampContainer}>
                <MaterialIcons name="access-time" size={16} color="#999" />
                <Text style={styles.timestamp}>
                  {t('collar.data.lastUpdate')}: {data.timestamp.toLocaleTimeString()}
                </Text>
              </View>
            </>
          ) : (
            <View style={styles.emptyState}>
              <MaterialIcons name="bluetooth-disabled" size={64} color="#ccc" />
              <Text style={styles.emptyStateTitle}>{t('collar.connection.notConnected')}</Text>
              <Text style={styles.emptyStateMessage}>{t('collar.connection.connectPrompt')}</Text>
            </View>
          )}

          <View style={styles.bottomSpacing} />
        </ScrollView>

        {/* ID Input Modal */}
        <Modal
          visible={showIdModal}
          transparent={true}
          animationType="slide"
          onRequestClose={() => setShowIdModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <MaterialCommunityIcons name="tag" size={32} color="#1e7c21" />
                <Text style={styles.modalTitle}>{t('collar.cattle.identification')}</Text>
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>{t('collar.cattle.enterId')}</Text>
                <TextInput
                  style={styles.input}
                  value={cattleId}
                  onChangeText={setCattleId}
                  placeholder={t('collar.cattle.placeholder')}
                  placeholderTextColor="#999"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>{t('collar.cattle.type')}</Text>
                <View style={styles.typeButtons}>
                  {['cow', 'bull', 'calf'].map(type => (
                    <TouchableOpacity
                      key={type}
                      style={[styles.typeButton, cattleType === type && styles.typeButtonActive]}
                      onPress={() => setCattleType(type)}
                    >
                      <Text style={[styles.typeButtonText, cattleType === type && styles.typeButtonTextActive]}>
                        {t(`collar.cattle.types.${type}`)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
              
              <View style={styles.modalButtons}>
                <TouchableOpacity 
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => setShowIdModal(false)}
                >
                  <Text style={styles.cancelButtonText}>{t('collar.actions.cancel')}</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={[styles.modalButton, styles.confirmButton]}
                  onPress={handleConnect}
                >
                  <Text style={styles.confirmButtonText}>{t('collar.actions.connect')}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* Disconnect Modal */}
        <Modal
          visible={showDisconnectModal}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setShowDisconnectModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <MaterialIcons name="warning" size={32} color="#F44336" />
                <Text style={styles.modalTitle}>{t('collar.connection.disconnectTitle')}</Text>
              </View>
              
              <Text style={styles.modalMessage}>
                {t('collar.connection.disconnectMessage')}
              </Text>
              
              <View style={styles.modalButtons}>
                <TouchableOpacity 
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => setShowDisconnectModal(false)}
                >
                  <Text style={styles.cancelButtonText}>{t('collar.actions.cancel')}</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={[styles.modalButton, styles.dangerButton]}
                  onPress={handleDisconnect}
                >
                  <Text style={styles.dangerButtonText}>{t('collar.actions.disconnect')}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    </>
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
    backgroundColor: '#1e7c21',
    paddingHorizontal: 16,
    paddingVertical: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginLeft: 12,
    flex: 1,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#fff',
    marginRight: 6,
  },
  statusDotPulse: {
    shadowColor: '#fff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 4,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  cattleSection: {
    backgroundColor: '#fff',
    marginTop: 16,
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  cattleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cattleInfo: {
    flex: 1,
    marginLeft: 12,
  },
  cattleLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 2,
  },
  cattleId: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
  cattleTypeContainer: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  cattleType: {
    fontSize: 14,
    color: '#1e7c21',
    fontWeight: '600',
  },
  section: {
    marginTop: 16,
    marginHorizontal: 16,
  },
  sectionHeader: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e7c21',
  },
  sectionContent: {
    backgroundColor: '#fff',
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  connectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1e7c21',
    paddingVertical: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  disconnectButton: {
    backgroundColor: '#F44336',
  },
  connectButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  alertSection: {
    backgroundColor: '#FFEBEE',
    marginHorizontal: 16,
    marginTop: 16,
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#F44336',
  },
  heatAlert: {
    backgroundColor: '#FFF3E0',
    borderLeftColor: '#FF9800',
  },
  alertHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  alertTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F44336',
    marginLeft: 8,
  },
  alertMessage: {
    fontSize: 14,
    color: '#D32F2F',
    lineHeight: 20,
  },
  dataCard: {
    padding: 16,
  },
  borderTop: {
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  dataHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dataLabel: {
    fontSize: 16,
    color: '#666',
    marginLeft: 12,
    fontWeight: '500',
  },
  dataValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#000',
    marginVertical: 8,
  },
  dataStatus: {
    fontSize: 14,
    fontWeight: '500',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    marginTop: 12,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  ruminationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ruminationDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#ccc',
    marginRight: 12,
  },
  ruminationDotActive: {
    backgroundColor: '#4CAF50',
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 4,
  },
  gpsContainer: {
    marginVertical: 12,
  },
  gpsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  gpsLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  gpsValue: {
    fontSize: 14,
    color: '#000',
    fontWeight: '600',
  },
  mapButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2196F3',
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 8,
  },
  mapButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  timestampContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    marginHorizontal: 16,
    padding: 12,
    backgroundColor: '#fff',
    borderRadius: 8,
  },
  timestamp: {
    fontSize: 12,
    color: '#999',
    marginLeft: 6,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    paddingHorizontal: 32,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#666',
    marginTop: 16,
  },
  emptyStateMessage: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
  bottomSpacing: {
    height: 32,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 400,
  },
  modalHeader: {
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
    marginTop: 8,
  },
  modalMessage: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#000',
  },
  typeButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  typeButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  typeButtonActive: {
    backgroundColor: '#1e7c21',
    borderColor: '#1e7c21',
  },
  typeButtonText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  typeButtonTextActive: {
    color: '#fff',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 8,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  confirmButton: {
    backgroundColor: '#1e7c21',
  },
  confirmButtonText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '600',
  },
  dangerButton: {
    backgroundColor: '#F44336',
  },
  dangerButtonText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '600',
  },
});