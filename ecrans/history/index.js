import { useNavigation } from '@react-navigation/native';
import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Image,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
export function  History() {
  const [searchText, setSearchText] = useState('');
  const navigation = useNavigation();
  const historyData = [
    {
      id: 1,
      name: 'Boeuf 453tfre67',
      condition: 'fièvre afteuse',
      status: 'Malade',
      statusColor: '#dc3545',
      image: require('../../assets/images/boeufs.jpg'),
      hasImage: true,
    },
    {
      id: 2,
      name: 'Boeuf 453tfre67',
      condition: 'fièvre afteuse',
      status: 'Malade',
      statusColor: '#dc3545',
      image: require('../../assets/images/boeufs.jpg'),
      hasImage: true,
    },
    {
      id: 3,
      name: 'Boeuf 453tfre67',
      condition: 'fièvre afteuse',
      status: 'Malade',
      statusColor: '#dc3545',
      image: require('../../assets/images/boeufs.jpg'),
      hasImage: true,
    },
    {
      id: 4,
      name: 'Boeuf 453tfre67',
      condition: 'fièvre afteuse',
      status: 'Guéri',
      statusColor: '#28a745',
      image: null,
      hasImage: false,
    },
    {
      id: 5,
      name: 'Boeuf 453tfre67',
      condition: 'fièvre afteuse',
      status: 'Guéri',
      statusColor: '#28a745',
      image: null,
      hasImage: false,
    },
    {
      id: 6,
      name: 'Boeuf 453tfre67',
      condition: 'fièvre afteuse',
      status: 'Mort',
      statusColor: '#6c757d',
      image: null,
      hasImage: false,
    },
  ];

  const renderHistoryItem = (item) => (
    <TouchableOpacity key={item.id} style={styles.historyItem}>
      <View style={styles.itemLeft}>
        {item.hasImage ? (
          <Image source={item.image} style={styles.animalImage} />
        ) : (
          <View style={styles.placeholderImage} />
        )}
        <View style={styles.itemInfo}>
          <Text style={styles.itemName}>{item.name}</Text>
          <Text style={styles.itemCondition}>{item.condition}</Text>
        </View>
      </View>
      <Text style={[styles.itemStatus, {color: item.statusColor}]}>
        {item.status}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="white" barStyle="dark-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity  onPress={() => navigation.goBack()} style={styles.backButton}>
          <View style={styles.backButtonCircle}>
            <Icon name="arrow-back" size={24} color="white" />
          </View>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Historique</Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Icon name="search" size={20} color="#999" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher"
            placeholderTextColor="#999"
            value={searchText}
            onChangeText={setSearchText}
          />
          <TouchableOpacity style={styles.filterButton}>
            <Icon name="tune" size={20} color="#333" />
          </TouchableOpacity>
        </View>
      </View>

      {/* History List */}
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {historyData.map(item => renderHistoryItem(item))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    backgroundColor: 'white',
  },
  backButton: {
    marginRight: 15,
  },
  backButtonCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#2E7D32',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: 'black',
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e9ecef',
    paddingHorizontal: 12,
    height: 48,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    paddingVertical: 0,
  },
  filterButton: {
    padding: 4,
  },
  scrollView: {
    flex: 1,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  itemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  animalImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 15,
  },
  placeholderImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#d6d8db',
    marginRight: 15,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 4,
  },
  itemCondition: {
    fontSize: 14,
    color: '#666',
  },
  itemStatus: {
    fontSize: 14,
    fontWeight: '500',
  },
});
