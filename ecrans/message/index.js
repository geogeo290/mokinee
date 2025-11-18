import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    SafeAreaView,
    FlatList,
    KeyboardAvoidingView,
    Platform,
    Alert,
    Image,
    ActivityIndicator,
} from 'react-native';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import axios from 'axios';
import { useUserStore } from '../../store';
import { API_URL } from '@env';

export function Message({ route }) {
    const { discussionId, recipientData } = route.params || {};
    const { user, token } = useUserStore();
    const navigation = useNavigation();
    const isFocused = useIsFocused();
    const [messages, setMessages] = useState([]);
    const [inputMessage, setInputMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const flatListRef = useRef(null);

    const [recipientName, setRecipientName] = useState(recipientData?.nom || "Destinataire");
    const [recipientPP, setRecipientPP] = useState(recipientData?.pp || null);
     const marqueCommeLu = async () => {
if (!discussionId) return;
  try {
    const response = await axios.get(
      `${API_URL}/lu/${discussionId}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    console.log("Réponse marqueCommeLu:", response.data);

    // ici tu peux traiter la réponse
    // par exemple si ton API renvoie `success: true`
    if (response.data.success) {
      // mettre à jour l’état de tes messages
    }
  } catch (error) {
    //console.error("Erreur marqueCommeLu:", error.response?.data || error.message);
  }
};
 useEffect(() => {
       marqueCommeLu();
    }, []);


       

    useEffect(() => {
        if (recipientData?.nom) setRecipientName(recipientData.nom);
        if (recipientData?.pp) setRecipientPP(recipientData.pp);
    }, [recipientData]);

    // 🔄 Fonction pour charger les messages depuis l'API
    const fetchMessages = async () => {
        if (!discussionId) {
            setMessages([]);
            return;
        }

        try {
            setLoading(true);
            const response = await axios.get(`${API_URL}/chat/list-message/${discussionId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.data.success) {
                const sortedMessages = (response.data.contenu || []).sort((a, b) =>
                    new Date(a.created_at || a.date) - new Date(b.created_at || b.date)
                );
                setMessages(sortedMessages);
                console.log("Messages chargés:", sortedMessages);
            } else {
                setMessages([]);
            }
        } catch (error) {
            console.error(error.response?.data || error.message);
            setMessages([]);
        } finally {
            setLoading(false);
        }
    };

    // Charger les messages à chaque fois que la page est focus
    useEffect(() => {
        if (isFocused) {
            fetchMessages();
        }
    }, [discussionId, token, isFocused]);

    // 🔝 Scroll vers le dernier message
    useEffect(() => {
        setTimeout(() => {
            if (flatListRef.current) {
                flatListRef.current.scrollToEnd({ animated: true });
            }
        }, 300);
    }, [messages]);

    // ✉️ Envoi de message (corrigé pour éviter doublons)
    const handleSendMessage = async () => {
        if (!inputMessage.trim() || !recipientData?.id) return;

        const messageData = new FormData();
        messageData.append('recepeteurId', recipientData.id);
        messageData.append('message', inputMessage.trim());
        messageData.append('typeContenu', 'texte');

        // Message temporaire
        const tempId = Date.now();
        const tempMessage = {
            id: tempId,
            expediteur_id: user.id,
            recepteur_id: recipientData.id,
            typeContenu: 'texte',
            message: inputMessage.trim(),
            date: "À l'instant",
            isSending: true,
        };
        setMessages(prev => [...prev, tempMessage]);
        setInputMessage('');

        try {
            const response = await axios.post(`${API_URL}/chat/send-message`, messageData, {
                headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'multipart/form-data' }
            });

            if (response.data.success && response.data.message) {
                // 🔥 Remplace le message temporaire par celui confirmé de l’API
                // setMessages(prev =>
                   //  prev.map(msg => msg.id === tempId ? response.data.message : msg)
               //  );
                
            } else {
                Alert.alert("Erreur", "Impossible d'envoyer le message.");
                setMessages(prev => prev.filter(msg => msg.id !== tempId));
            }
        } catch (error) {
            console.error(error.response?.data || error.message);
            Alert.alert("Erreur", "Impossible d'envoyer le message.");
            setMessages(prev => prev.filter(msg => msg.id !== tempId));
        }
    };

    // 🔹 Affichage d'un message
    const renderMessage = ({ item }) => {
        const isMyMessage = item.expediteur_id == user.id;

        return (
            <View style={[styles.messageContainer, isMyMessage ? styles.sentMessage : styles.receivedMessage]}>
                <Text style={styles.messageText}>{item.message}</Text>
                <Text style={styles.messageDate}>
                   {item.date}
                </Text>
            </View>
        );
    };

    const recipientImageSource = recipientPP ? { uri: `${API_URL}/${recipientPP}` } : require('../../assets/images/veterinaire.jpeg');

    return (
        <SafeAreaView style={styles.container}>
            {/* HEADER */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <MaterialCommunityIcons name="arrow-left" size={24} color="#fff" />
                </TouchableOpacity>
                <Image source={recipientImageSource} style={styles.profilePicture} />
                <Text style={styles.headerTitle}>Dr. {recipientName}</Text>
                <View style={styles.headerIcons}>
                    <TouchableOpacity onPress={() => {}} style={styles.headerIcon}>
                        <MaterialCommunityIcons name="phone" size={24} color="#fff" />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => {}} style={styles.headerIcon}>
                        <MaterialCommunityIcons name="video" size={24} color="#fff" />
                    </TouchableOpacity>
                </View>
            </View>

            {/* LISTE DES MESSAGES */}
            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#00AA5B" />
                    <Text style={{ marginTop: 10 }}>Chargement des messages...</Text>
                </View>
            ) : (
                <FlatList
                    ref={flatListRef}
                    data={messages}
                    keyExtractor={(item, index) => item.id ? item.id.toString() : index.toString()}
                    renderItem={renderMessage}
                    contentContainerStyle={styles.messageList}
                />
            )}
            
            {messages.length === 0 && !loading && (
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>Commencez la conversation en envoyant un message.</Text>
                </View>
            )}

            {/* BARRE DE SAISIE */}
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={styles.inputContainer}
            >
                <View style={styles.inputWrapper}>
                    <TouchableOpacity onPress={() => {}} style={styles.inputIcon}>
                        <Icon name="add" size={24} color="#00AA5B" />
                    </TouchableOpacity>
                    <TextInput
                        style={styles.input}
                        value={inputMessage}
                        onChangeText={setInputMessage}
                        placeholder="Message"
                        placeholderTextColor="#999"
                    />
                    <TouchableOpacity onPress={handleSendMessage} style={styles.sendButton}>
                        <Icon name="send" size={24} color="#fff" />
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f5f5' },
    header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#0a7b46', elevation: 2 },
    backButton: { marginRight: 10,marginTop:30 },
    profilePicture: { width: 40, height: 40, borderRadius: 20, marginRight: 10,marginTop:30 },
    headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#fff', flex: 1,marginTop:30 },
    headerIcons: { flexDirection: 'row',marginTop:30 },
    headerIcon: { marginLeft: 15 },
    messageList: { paddingHorizontal: 10, paddingVertical: 10, flexGrow: 1 },
    messageContainer: { padding: 10, borderRadius: 10, maxWidth: '80%', marginBottom: 10 },
    sentMessage: { backgroundColor: '#dcf8c6', alignSelf: 'flex-end' },
    receivedMessage: { backgroundColor: '#fff', alignSelf: 'flex-start' },
    messageText: { fontSize: 16, color: '#000' },
    messageDate: { fontSize: 10, color: '#888', alignSelf: 'flex-end', marginTop: 5 },
    inputContainer: { backgroundColor: '#fff', borderTopWidth: 1, borderColor: '#ddd', paddingVertical: 8, paddingHorizontal: 10 },
    inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f5f5f5', borderRadius: 25, paddingHorizontal: 10 },
    inputIcon: { marginRight: 10 },
    input: { flex: 1, fontSize: 16, color: '#000', paddingVertical: Platform.OS === 'ios' ? 12 : 8 },
    sendButton: { backgroundColor: '#0a7b46', borderRadius: 20, width: 40, height: 40, justifyContent: 'center', alignItems: 'center', marginLeft: 10 },
    emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
    emptyText: { textAlign: 'center', fontSize: 16, color: '#888' }
});
