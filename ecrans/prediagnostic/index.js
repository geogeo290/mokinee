import React, { useState, useEffect, useMemo } from "react";
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  ScrollView,
  TouchableWithoutFeedback,
  Image,
  ActivityIndicator,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { launchImageLibrary, launchCamera } from "react-native-image-picker";
import axios from "axios";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { useTranslation } from 'react-i18next'; 
import { useNavigation } from "@react-navigation/native";
// Début de l'ajout du modèle de texte Gemini
import { GoogleGenAI } from "@google/genai";

// Initialiser l'IA de Gemini. REMPLACER 'VOTRE_CLE_API_GEMINI' par votre clé API réelle.
const ai = new GoogleGenAI({
  apiKey: 'AIzaSyBIBNdJ9QQ5vpC8F_Vu4cxiJQDA7m0faU4', // Remplacer par votre clé API
});

const model = "gemini-2.5-flash"; // Modèle de texte que nous allons utiliser

// Fonction pour générer une réponse de l'IA de Gemini
const generateGeminiResponse = async (prompt) => {
  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        // Ajout de la configuration pour forcer la sortie en JSON
        responseMimeType: "application/json",
      },
    });
    // La réponse texte devrait être une chaîne JSON
    return response.text;
  } catch (error) {
    console.error("Erreur Gemini API:", error);
    // Retourne un message d'erreur JSON par défaut
    return JSON.stringify({
      diagnostic: "Erreur d'analyse.",
      gravite: "urgente",
      maladie_probable: "Service indisponible",
      conseils_immediats: ["Vérifiez votre connexion", "Réessayez plus tard"],
      recommandation_veterinaire: "Veuillez consulter un vétérinaire immédiatement.",
    });
  }
};
// Fin de l'ajout du modèle de texte Gemini

// NOUVEAU COMPOSANT POUR L'AFFICHAGE STRUCTURÉ DE LA RÉPONSE TEXTE DE GEMINI
const GeminiTextCard = ({ responseData, navigation }) => {
  const { diagnostic, gravite, maladie_probable, conseils_immediats, recommandation_veterinaire } = responseData;

  const getGraviteStyle = (level) => {
    switch (level?.toLowerCase()) {
      case 'faible':
        return { backgroundColor: '#E8F5E9', color: '#388E3C' }; // Vert clair
      case 'modérée':
      case 'modere':
        return { backgroundColor: '#FFF9C4', color: '#FBC02D' }; // Jaune clair
      case 'urgente':
      case 'urgent':
        return { backgroundColor: '#FFEBEE', color: '#D32F2F' }; // Rouge clair
      default:
        return { backgroundColor: '#CFD8DC', color: '#546E7A' }; // Gris
    }
  };

  const graviteStyle = getGraviteStyle(gravite);
  const graviteIcon = (level) => {
    switch (level?.toLowerCase()) {
      case 'faible': return 'check-circle-outline';
      case 'modérée':
      case 'modere': return 'alert-circle-outline';
      case 'urgente':
      case 'urgent': return 'alert-octagram-outline';
      default: return 'help-circle-outline';
    }
  };

  return (
    <View style={styles.geminiCard}>
      <View style={styles.geminiHeader}>
        <MaterialCommunityIcons name="robot-outline" size={28} color="#1B5E3C" />
        <Text style={styles.geminiTitle}>Analyse des symptômes</Text>
      </View>
      
      <View style={[styles.geminiGraviteBadge, { backgroundColor: graviteStyle.backgroundColor }]}>
        <MaterialCommunityIcons 
          name={graviteIcon(gravite)} 
          size={16} 
          color={graviteStyle.color} 
          style={{ marginRight: 6 }} 
        />
        <Text style={[styles.geminiGraviteText, { color: graviteStyle.color }]}>
          Gravité : {gravite || 'Inconnue'}
        </Text>
      </View>

      <View style={styles.geminiSection}>
        <Text style={styles.geminiSectionTitle}>Maladie Probable</Text>
        <Text style={styles.geminiTextValue}>{maladie_probable || 'Aucune détection claire.'}</Text>
      </View>

      <View style={styles.geminiSection}>
        <Text style={styles.geminiSectionTitle}>Diagnostic Détaillé</Text>
        <Text style={styles.geminiTextValue}>{diagnostic || 'L\'IA n\'a pas fourni de description détaillée.'}</Text>
      </View>
      
      {Array.isArray(conseils_immediats) && conseils_immediats.length > 0 && (
        <View style={styles.geminiSection}>
          <Text style={styles.geminiSectionTitle}>Conseils Immédiats 📋</Text>
          {conseils_immediats.map((conseil, index) => (
            <View key={index} style={styles.geminiListItem}>
              <Text style={styles.geminiListBullet}>•</Text>
              <Text style={styles.geminiListItemText}>{conseil}</Text>
            </View>
          ))}
        </View>
      )}

      <View style={styles.geminiSection}>
        <Text style={styles.geminiSectionTitle}>Recommandation Finale</Text>
        <Text style={styles.geminiVetoText}>
          {recommandation_veterinaire || "Veuillez consulter un vétérinaire pour un diagnostic définitif."}
        </Text>
      </View>

      <TouchableOpacity
        style={styles.contactButton}
        onPress={() => navigation.navigate('veterinaires')}
      >
        <MaterialCommunityIcons name="stethoscope" size={20} color="#fff" />
        <Text style={styles.contactButtonText}>Contacter un vétérinaire</Text>
      </TouchableOpacity>
    </View>
  );
};
// FIN DU NOUVEAU COMPOSANT

export function Prediagnostic() {
  const navigation = useNavigation();
  const { t } = useTranslation(); // Initialisation de la traduction


  const API = axios.create({
    baseURL: "http://35.177.48.103/api/ia",
    headers: {
      Authorization: `Bearer 16|lTVdq3XlTdF6roHWQnebtoOMjLfWXMMzO5RTt0vk30b68007`,
    },
  });

  const [plusModalVisible, setPlusModalVisible] = useState(false);
  const [sidebarVisible, setSidebarVisible] = useState(false);

  const [search, setSearch] = useState("");
  const [chats, setChats] = useState([]);
  const [messages, setMessages] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [maladie, setMaladie] = useState("");

  const [inputText, setInputText] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);

  const [loadingChats, setLoadingChats] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    fetchChats();
  }, []);

  const fetchChats = async () => {
    try {
      setLoadingChats(true);
      const res = await API.get("/history");
      if (res.data?.statut === 200) setChats(res.data.data || []);
    } catch (err) {
      console.log("Erreur fetchChats", err);
    } finally {
      setLoadingChats(false);
    }
  };

  const fetchMessages = async (chatId) => {
    try {
      setLoadingMessages(true);
      setSelectedChat(chatId);
      const res = await API.get(`/request/${chatId}`);
      if (res.data?.statut === 200) setMessages(res.data.data || []);
      else setMessages([]);
    } catch (err) {
      console.log("Erreur fetchMessages", err);
    } finally {
      setLoadingMessages(false);
    }
  };
    
  // Nouvelle fonction pour gérer l'analyse de texte via Gemini
  const handleTextAnalysis = async (text, currentChatId) => {
    // 1. Définir le prompt système pour Gemini
    const systemPrompt = `Vous êtes un assistant de prédétection de maladies animales (vache, porc, poule, etc.) appelé Mokine IA. L'utilisateur va décrire des symptômes. Votre rôle est de fournir une analyse préliminaire NON DÉFINITIVE. Vous devez IMPÉRATIVEMENT répondre UNIQUEMENT avec un objet JSON qui respecte la structure suivante, sans aucun texte explicatif avant ou après :
    {
      "diagnostic": "Décrivez le diagnostic potentiel, professionnellement et concisement. (ex: 'Les symptômes indiquent un potentiel rhume saisonnier, souvent bénin.')",
      "gravite": "faible", 
      "maladie_probable": "Nommez la maladie la plus probable (ex: 'Simple refroidissement')",
      "conseils_immediats": ["conseil 1 (ex: 'Isolez l'animal')", "conseil 2 (ex: 'Surveillez la température')"],
      "recommandation_veterinaire": "Recommandation ferme de consulter un vétérinaire pour un diagnostic définitif."
    }
    L'utilisateur saisit les symptômes suivants : "${text}"`;
    
    // 2. Appeler l'API Gemini
    const geminiResponseText = await generateGeminiResponse(systemPrompt);

    // 3. Enregistrer le message utilisateur et la réponse IA via l'API existante
    const formData = new FormData();
    formData.append("typeContenu", "texte");
    formData.append("message", text);

    try {
        const dbRes = await API.post("/request/send", formData, {
            headers: { "Content-Type": "multipart/form-data" },
        });

        let newChatId = currentChatId;
        if (!currentChatId && dbRes.data?.discussion_id) {
            newChatId = dbRes.data.discussion_id;
            setSelectedChat(newChatId);
        }

        // Afficher la réponse de Gemini immédiatement
         const iaMsg = {
            id: Date.now() + 1,
            typeContenu: "texte",
            appartenance: "ia",
            // On stocke la chaîne JSON de Gemini
            contenu: { message: geminiResponseText }, 
            created_at: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, iaMsg]);
        
    } catch (err) {
        console.log("Erreur envoi DB pour analyse texte", err);
        // Afficher la réponse de Gemini même si l'enregistrement dans la DB échoue
         const iaMsg = {
            id: Date.now() + 1,
            typeContenu: "texte",
            appartenance: "ia",
            // On ajoute un préfixe d'erreur au message JSON
            contenu: { message: geminiResponseText },
            created_at: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, iaMsg]);
    }
    
    setInputText("");
    setSending(false);
};


  const handleSend = async () => {
    if (!inputText && !selectedImage) return;

    setSending(true);

    // Message de l'utilisateur affiché immédiatement
    const userMsg = {
      id: Date.now(),
      typeContenu: selectedImage ? "fichier" : "texte",
      appartenance: "user",
      contenu: selectedImage ? { lien: selectedImage.uri } : { message: inputText },
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    
    // Si c'est du TEXTE, on appelle la fonction Gemini
    if (!selectedImage) {
        await handleTextAnalysis(inputText, selectedChat);
        return;
    }
    
    // Logique existante pour l'envoi de fichiers (Image) au backend
    const formData = new FormData();
    formData.append("typeContenu", "fichier");
    formData.append("maladie", maladie);
    formData.append("file", {
        uri: selectedImage.uri,
        name: selectedImage.fileName || "photo.jpg",
        type: selectedImage.type || "image/jpeg",
    });
    if (selectedChat) formData.append("listediscussionia_id", selectedChat);


    try {
       // L'appel API pour l'image
      const res = await API.post("/request/send", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      console.log(formData);

      if (res.data?.success) {
        if (!selectedChat && res.data.discussion_id) setSelectedChat(res.data.discussion_id);

        if (res.data.ia_response) {
          const iaMsg = {
            id: Date.now() + 1,
            typeContenu: "texte",
            appartenance: "ia",
            // Garder la logique existante pour l'image
            contenu: { message: JSON.stringify(res.data.ia_response) }, 
            created_at: new Date().toISOString(),
          };
          setMessages((prev) => [...prev, iaMsg]);
        }
      }
      setInputText("");
      setSelectedImage(null);
    } catch (err) {
      console.log("Erreur envoi (fichier)", err);
    } finally {
      setSending(false);
    }
  };

  const [imageSourceModal, setImageSourceModal] = useState(false);
  const [selectedMaladie, setSelectedMaladie] = useState("");

  const handleMaladieSelection = (type) => {
    setSelectedMaladie(type);
    setPlusModalVisible(false);
    setImageSourceModal(true);
  };

  const pickImageFromGallery = () => {
    setImageSourceModal(false);
    setMaladie(selectedMaladie);
    launchImageLibrary({ mediaType: "photo" }, (res) => {
      if (!res.didCancel && !res.errorCode) setSelectedImage(res.assets[0]);
    });
  };

  const takePhoto = () => {
    setImageSourceModal(false);
    setMaladie(selectedMaladie);
    launchCamera({ mediaType: "photo" }, (res) => {
      if (!res.didCancel && !res.errorCode) setSelectedImage(res.assets[0]);
    });
  };

  const filteredChats = useMemo(() => {
    if (!search.trim()) return chats;
    return chats.filter((c) => c.title?.toLowerCase().includes(search.toLowerCase()));
  }, [search, chats]);

  const showWelcomeMessage = messages.length === 0;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack('accueil')}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#fff" />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Image 
            source={require('../../assets/images/logo.jpg')} 
            style={styles.headerLogo}
            resizeMode="contain"
          />
          <Text style={styles.headerTitle}>{t('prediagnostic.title')}</Text>
        </View>
        <TouchableOpacity onPress={() => setSidebarVisible(true)} style={styles.menuButton}>
          <Icon name="menu" size={28} color="#1B5E3C" />
        </TouchableOpacity>
      </View>

      {/* Messages */}
      {showWelcomeMessage ? (
        <View style={styles.welcomeContainer}>
          <View style={styles.welcomeIconContainer}>
            <MaterialCommunityIcons name="robot-outline" size={80} color="#1B5E3C" />
          </View>
          <Text style={styles.welcomeText}>{t('prediagnostic.welcome.question')}</Text>
          <Text style={styles.welcomeSubtext}>
            {t('prediagnostic.welcome.subtitle')}
          </Text>
        </View>
      ) : (
        <ScrollView style={styles.chatContainer} contentContainerStyle={styles.chatContent}>
          {loadingMessages ? (
            <ActivityIndicator size="large" color="#1B5E3C" style={styles.loader} />
          ) : (
            messages?.map((msg) => (
              <View
                key={msg.id}
                style={[
                  styles.messageBubble,
                  msg.appartenance === "ia" ? styles.leftBubble : styles.rightBubble,
                ]}
              >
                {msg.typeContenu === "texte" ? (() => {
                  let iaResponse = msg?.contenu?.message;
                  // Tente de parser la réponse JSON pour l'analyse d'image OU l'analyse de texte
                  let parsedResponse = null;
                  if (iaResponse && typeof iaResponse === "string") {
                    try { parsedResponse = JSON.parse(iaResponse); } catch { parsedResponse = null; }
                  }

                  if (parsedResponse?.modele) {
                    // C'est une réponse d'analyse d'IMAGE (logique existante)
                    const modele = parsedResponse.modele;
                    return (
                      <View style={styles.card}>
                        {modele === "pieds" && (
                          <>
                            <View style={styles.cardHeader}>
                              <MaterialCommunityIcons name="foot-print" size={24} color="#1B5E3C" />
                              <Text style={[styles.cardTitle, parsedResponse?.result?.title?.toLowerCase() !== "sain" && parsedResponse?.result?.title?.toLowerCase() !== "aucune detection" && parsedResponse?.result?.title?.toLowerCase() !== "aucune détection" && parsedResponse?.result?.title?.toLowerCase() !== "normal" && !parsedResponse?.result?.title?.toLowerCase().includes("aucune") && { color: "#D32F2F" }]}>
                                {parsedResponse?.result?.title || 'Analyse des pieds'}
                              </Text>
                            </View>
                            <View style={styles.confidenceBadge}>
                              <Text style={styles.confidenceText}>
                                Confiance : {(parsedResponse?.confidence * 100)?.toFixed(1) || 'N/A'}%
                              </Text>
                            </View>
                            {parsedResponse?.result?.text &&
                              Object.entries(parsedResponse?.result?.text)?.map(([key, value]) => (
                                <View key={key} style={styles.cardRow}>
                                  <Text style={styles.cardKey}>{key || 'Clé Inconnue'}</Text>
                                  <Text style={styles.cardValue}>{value || 'Valeur Inconnue'}</Text>
                                </View>
                              ))}
                          </>
                        )}
                        {modele === "peau" && (
                          <>
                            <View style={styles.cardHeader}>
                              <MaterialCommunityIcons name="hand-heart" size={24} color="#1B5E3C" />
                              <Text style={[styles.cardTitle, parsedResponse?.predicted_class?.toLowerCase() !== "sain" && parsedResponse?.predicted_class?.toLowerCase() !== "aucune detection" && parsedResponse?.predicted_class?.toLowerCase() !== "aucune détection" && parsedResponse?.predicted_class?.toLowerCase() !== "normal" && !parsedResponse?.predicted_class?.toLowerCase().includes("aucune") && { color: "#D32F2F" }]}>
                                État de la peau : {parsedResponse?.predicted_class || 'N/A'}
                              </Text>
                            </View>
                            <View style={styles.confidenceBadge}>
                              <Text style={styles.confidenceText}>
                                Confiance : {(parsedResponse?.confidence_percent)?.toFixed(2) || 'N/A'}%
                              </Text>
                            </View>
                            <View style={styles.cardRow}>
                              <Text style={styles.cardKey}>Message</Text>
                              <Text style={styles.cardValue}>{parsedResponse?.explanation?.message || 'Aucun message.'}</Text>
                            </View>
                            <View style={styles.cardRow}>
                              <Text style={styles.cardKey}>Conseils</Text>
                              <Text style={styles.cardValue}>{parsedResponse?.explanation?.care_tips || 'Aucun conseil.'}</Text>
                            </View>
                            <View style={styles.cardRow}>
                              <Text style={styles.cardKey}>Rassurance</Text>
                              <Text style={styles.cardValue}>{parsedResponse?.explanation?.reassurance || 'N/A'}</Text>
                            </View>
                          </>
                        )}
                        {modele === "bouche" && (
                          <>
                            <View style={styles.cardHeader}>
                              <MaterialCommunityIcons name="tooth" size={24} color="#1B5E3C" />
                              <Text style={[styles.cardTitle, parsedResponse?.details?.diagnostic?.toLowerCase() !== "sain" && parsedResponse?.details?.diagnostic?.toLowerCase() !== "aucune detection" && parsedResponse?.details?.diagnostic?.toLowerCase() !== "aucune détection" && parsedResponse?.details?.diagnostic?.toLowerCase() !== "normal" && !parsedResponse?.details?.diagnostic?.toLowerCase().includes("aucune") && { color: "#D32F2F" }]}>
                                Diagnostic : {parsedResponse?.details?.diagnostic || 'N/A'}
                              </Text>
                            </View>
                            <View style={styles.confidenceBadge}>
                              <Text style={styles.confidenceText}>
                                Confiance : {parsedResponse?.confidence?.toFixed(2) || 'N/A'}%
                              </Text>
                            </View>
                            <View style={styles.cardRow}>
                              <Text style={styles.cardKey}>Causes</Text>
                              {parsedResponse?.details?.causes?.map((c, idx) => (
                                <Text key={idx} style={styles.cardListItem}>• {c ? String(c) : 'Cause inconnue'}</Text>
                              ))}
                            </View>
                            <View style={styles.cardRow}>
                              <Text style={styles.cardKey}>Conseils</Text>
                              <Text style={styles.cardValue}>{parsedResponse?.details?.conseils || 'Aucun conseil.'}</Text>
                            </View>
                            <View style={styles.cardRow}>
                              <Text style={styles.cardKey}>Prévention</Text>
                              {parsedResponse?.details?.prevention?.map((p, idx) => (
                                <Text key={idx} style={styles.cardListItem}>• {p ? String(p) : 'Prévention inconnue'}</Text>
                              ))}
                            </View>
                          </>
                        )}

                        <TouchableOpacity
                          style={styles.contactButton}
                          onPress={() => navigation.navigate('veterinaires')}
                        >
                          <MaterialCommunityIcons name="stethoscope" size={20} color="#fff" />
                          <Text style={styles.contactButtonText}>Contacter un vétérinaire</Text>
                        </TouchableOpacity>
                      </View>
                    );
                  } else if (parsedResponse?.gravite) {
                    // C'est une réponse d'analyse de TEXTE de Gemini (NOUVEL AFFICHAGE)
                    return <GeminiTextCard responseData={parsedResponse} navigation={navigation} />;
                  } else {
                    // C'est un texte IA simple (si le parsing échoue)
                    return <Text style={styles.messageText}>{String(iaResponse)}</Text>;
                  }
                })() : (
                  <Image
                    source={{
                      uri: msg.contenu?.lien?.startsWith("file:")
                        ? msg.contenu?.lien
                        : `http://35.177.48.103/storage/${msg?.contenu?.lien}`,
                    }}
                    style={styles.messageImage}
                  />
                )}
              </View>
            ))
          )}
        </ScrollView>
      )}

      {/* Footer (le reste du composant reste inchangé) */}
      <View style={styles.footerContainer}>
        
        <View style={styles.footer}>
          {selectedImage && (
            <View style={styles.previewBox}>
              <Image source={{ uri: selectedImage.uri }} style={styles.previewImage} />
              <TouchableOpacity onPress={() => setSelectedImage(null)} style={styles.removeImageButton}>
                <Icon name="close" size={18} color="#fff" />
              </TouchableOpacity>
            </View>
          )}
          <View style={styles.inputContainer}>
            <TouchableOpacity style={styles.plusButton} onPress={() => setPlusModalVisible(true)}>
              <Icon name="add-circle" size={28} color="#1B5E3C" />
            </TouchableOpacity>
            <TextInput
              style={styles.textInput}
              placeholder={t('prediagnostic.input.placeholder')}
              value={inputText}
              onChangeText={setInputText}
              placeholderTextColor="#999"
              multiline
            />
            <TouchableOpacity style={styles.sendButton} onPress={handleSend} disabled={sending}>
              {sending ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Icon name="send" size={24} color="#fff" />
              )}
              
            </TouchableOpacity>
            
          </View>
          <Text style={styles.disclaimer}>{t('prediagnostic.input.disclaimer')}</Text>
        </View>
      </View>

      {/* Modal + */}
      <Modal transparent visible={plusModalVisible} animationType="fade">
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setPlusModalVisible(false)}>
          <TouchableWithoutFeedback>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{t('prediagnostic.modals.chooseModel.title')}</Text>
                <TouchableOpacity onPress={() => setPlusModalVisible(false)}>
                  <Icon name="close" size={24} color="#666" />
                </TouchableOpacity>
              </View>
              
              <TouchableOpacity style={styles.modalOption} onPress={() => handleMaladieSelection("pieds")}>
                <View style={styles.modalIconContainer}>
                  <MaterialCommunityIcons name="foot-print" size={28} color="#1B5E3C" />
                </View>
                <View style={styles.modalTextContainer}>
                  <Text style={styles.modalOptionTitle}>{t('prediagnostic.modals.chooseModel.feet.title')}</Text>
                  <Text style={styles.modalOptionDesc}>{t('prediagnostic.modals.chooseModel.feet.description')}</Text>
                </View>
                <Icon name="chevron-right" size={24} color="#ccc" />
              </TouchableOpacity>

              <TouchableOpacity style={styles.modalOption} onPress={() => handleMaladieSelection("peau")}>
                <View style={styles.modalIconContainer}>
                  <MaterialCommunityIcons name="hand-heart" size={28} color="#1B5E3C" />
                </View>
                <View style={styles.modalTextContainer}>
                  <Text style={styles.modalOptionTitle}>{t('prediagnostic.modals.chooseModel.skin.title')}</Text>
                  <Text style={styles.modalOptionDesc}>{t('prediagnostic.modals.chooseModel.skin.description')}</Text>
                </View>
                <Icon name="chevron-right" size={24} color="#ccc" />
              </TouchableOpacity>

              <TouchableOpacity style={styles.modalOption} onPress={() => handleMaladieSelection("bouche")}>
                <View style={styles.modalIconContainer}>
                  <MaterialCommunityIcons name="tooth" size={28} color="#1B5E3C" />
                </View>
                <View style={styles.modalTextContainer}>
                  <Text style={styles.modalOptionTitle}>{t('prediagnostic.modals.chooseModel.mouth.title')}</Text>
                  <Text style={styles.modalOptionDesc}>{t('prediagnostic.modals.chooseModel.mouth.description')}</Text>
                </View>
                <Icon name="chevron-right" size={24} color="#ccc" />
              </TouchableOpacity>
            </View>
          </TouchableWithoutFeedback>
        </TouchableOpacity>
      </Modal>

      {/* Modal Source Image */}
      <Modal transparent visible={imageSourceModal} animationType="fade">
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setImageSourceModal(false)}>
          <TouchableWithoutFeedback>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{t('prediagnostic.modals.imageSource.title')}</Text>
                <TouchableOpacity onPress={() => setImageSourceModal(false)}>
                  <Icon name="close" size={24} color="#666" />
                </TouchableOpacity>
              </View>
              
              <TouchableOpacity style={styles.modalOption} onPress={takePhoto}>
                <View style={styles.modalIconContainer}>
                  <MaterialCommunityIcons name="camera" size={28} color="#1B5E3C" />
                </View>
                <View style={styles.modalTextContainer}>
                  <Text style={styles.modalOptionTitle}>{t('prediagnostic.modals.imageSource.camera.title')}</Text>
                  <Text style={styles.modalOptionDesc}>{t('prediagnostic.modals.imageSource.camera.description')}</Text>
                </View>
                <Icon name="chevron-right" size={24} color="#ccc" />
              </TouchableOpacity>

              <TouchableOpacity style={styles.modalOption} onPress={pickImageFromGallery}>
                <View style={styles.modalIconContainer}>
                  <MaterialCommunityIcons name="image" size={28} color="#1B5E3C" />
                </View>
                <View style={styles.modalTextContainer}>
                  <Text style={styles.modalOptionTitle}>{t('prediagnostic.modals.imageSource.gallery.title')}</Text>
                  <Text style={styles.modalOptionDesc}>{t('prediagnostic.modals.imageSource.gallery.description')}</Text>
                </View>
                <Icon name="chevron-right" size={24} color="#ccc" />
              </TouchableOpacity>
            </View>
          </TouchableWithoutFeedback>
        </TouchableOpacity>
      </Modal>

      {/* Sidebar */}
      <Modal
        animationType="slide"
        transparent
        visible={sidebarVisible}
        onRequestClose={() => setSidebarVisible(false)}
      >
        <View style={styles.sidebarOverlay}>
          <TouchableWithoutFeedback>
            <View style={styles.sidebar}>
              <View style={styles.sidebarHeader}>
                <Text style={styles.sidebarTitle}>{t('prediagnostic.sidebar.title')}</Text>
                <TouchableOpacity onPress={() => setSidebarVisible(false)}>
                  <Icon name="close" size={24} color="#666" />
                </TouchableOpacity>
              </View>

              {loadingChats ? (
                <ActivityIndicator size="large" color="#1B5E3C" style={{ marginTop: 20 }} />
              ) : (
                <ScrollView showsVerticalScrollIndicator={false}>
                  <TouchableOpacity
                    style={styles.newChatButton}
                    onPress={() => {
                      setSelectedChat(null);
                      setMessages([]);
                      setSidebarVisible(false);
                    }}
                  >
                    <Icon name="add-circle-outline" size={22} color="#1B5E3C" />
                    <Text style={styles.newChatText}>{t('prediagnostic.sidebar.newChat')}</Text>
                  </TouchableOpacity>

                  <View style={styles.divider} />

                  {filteredChats?.map((item) => (
                    <TouchableOpacity
                      key={item.id}
                      style={styles.historyItem}
                      onPress={() => {
                        fetchMessages(item.id);
                        setSidebarVisible(false);
                      }}
                    >
                      <MaterialCommunityIcons name="message-text-outline" size={20} color="#666" />
                      <Text style={styles.historyItemText} numberOfLines={1}>
                        {item.title || `${item.date}`}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              )}
            </View>
          </TouchableWithoutFeedback>
          <TouchableOpacity style={{ flex: 1 }} onPress={() => setSidebarVisible(false)} />
        </View>
      </Modal>
    </View>
  );
}

// 3. MISE À JOUR DES STYLES POUR INCLURE LE DESIGN DE LA CARTE GEMINI
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8F9FA" },
  header: { 
    flexDirection: "row", 
    justifyContent: "space-between", 
    alignItems: "center", 
    paddingHorizontal: 16, 
    paddingTop: 50,
    paddingBottom: 16,
    backgroundColor: "#FFFFFF", 
    borderBottomWidth: 1, 
    borderBottomColor: "#E8E8E8",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  headerTitle: { fontSize: 22, fontWeight: "700", color: "#1B5E3C" },
  headerTitleContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  headerLogo: {
    width: 32,
    height: 32,
  },
  backButton: { 
    backgroundColor: "#1B5E3C", 
    borderRadius: 25, 
    width: 42, 
    height: 42, 
    alignItems: "center", 
    justifyContent: "center",
    elevation: 3,
  },
  menuButton: { 
    width: 42, 
    height: 42, 
    alignItems: "center", 
    justifyContent: "center" 
  },
  
  welcomeContainer: { 
    flex: 1, 
    justifyContent: "center", 
    alignItems: "center", 
    paddingHorizontal: 40 
  },
  welcomeIconContainer: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: "#E8F5E9",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },
  welcomeText: { 
    fontSize: 28, 
    fontWeight: "700", 
    color: "#1B5E3C", 
    textAlign: "center",
    marginBottom: 12,
  },
  welcomeSubtext: { 
    fontSize: 16, 
    color: "#666", 
    textAlign: "center",
    lineHeight: 24,
  },
  
  chatContainer: { flex: 1 },
  chatContent: { padding: 16 },
  loader: { marginTop: 20 },
  messageBubble: { maxWidth: "85%", padding: 0, borderRadius: 16, marginVertical: 6, elevation: 1 },
  leftBubble: { alignSelf: "flex-start", backgroundColor: "#FFFFFF", borderBottomLeftRadius: 4 },
  rightBubble: { alignSelf: "flex-end", backgroundColor: "#E8F5E9", borderBottomRightRadius: 4 },
  messageText: { fontSize: 16, color: "#333", lineHeight: 22, padding: 14, }, // Garder padding pour texte non structuré
  messageImage: { width: 180, height: 180, borderRadius: 12, margin: 14, },
  
  // NOUVEAUX STYLES POUR LA CARTE DE RÉPONSE GEMINI TEXTE
  geminiCard: { 
    backgroundColor: "#FFFFFF", 
    width: "100%", 
    padding: 16, 
    borderRadius: 16, 
    shadowColor: "#000", 
    shadowOpacity: 0.08, 
    shadowRadius: 8, 
    elevation: 3,
    borderWidth: 1,
    borderColor: "#E8E8E8",
  },
  geminiHeader: { 
    flexDirection: "row", 
    alignItems: "center", 
    marginBottom: 12,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
    paddingBottom: 8,
  },
  geminiTitle: { 
    fontSize: 18, 
    fontWeight: "700", 
    color: "#1B5E3C",
  },
  geminiGraviteBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: "flex-start",
    marginBottom: 16,
  },
  geminiGraviteText: { 
    fontSize: 14, 
    fontWeight: "700", 
  },
  geminiSection: { 
    marginBottom: 16, 
    paddingTop: 4,
  },
  geminiSectionTitle: { 
    fontWeight: "700", 
    color: "#1B5E3C", 
    fontSize: 15,
    marginBottom: 6,
  },
  geminiTextValue: { 
    color: "#555", 
    fontSize: 14,
    lineHeight: 20,
  },
  geminiVetoText: {
    color: "#D32F2F", // Rouge pour la recommandation vétérinaire
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "600",
    padding: 8,
    backgroundColor: "#FFEBEE",
    borderRadius: 8,
  },
  geminiListItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginTop: 4,
  },
  geminiListBullet: {
    marginRight: 8,
    fontSize: 16,
    color: "#1B5E3C",
    fontWeight: "900",
    marginTop: -2,
  },
  geminiListItemText: {
    flex: 1,
    color: "#555", 
    fontSize: 14,
    lineHeight: 20,
  },

  // Styles pour la carte d'analyse d'image (existants)
  card: { 
    backgroundColor: "#FFFFFF", 
    width: "100%", 
    padding: 16, 
    borderRadius: 16, 
    shadowColor: "#000", 
    shadowOpacity: 0.08, 
    shadowRadius: 8, 
    elevation: 3,
    borderWidth: 1,
    borderColor: "#E8E8E8",
  },
  cardHeader: { 
    flexDirection: "row", 
    alignItems: "center", 
    marginBottom: 12,
    gap: 10,
  },
  cardTitle: { 
    fontSize: 18, 
    fontWeight: "700", 
    color: "#1B5E3C",
    flex: 1,
  },
  confidenceBadge: {
    backgroundColor: "#E8F5E9",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: "flex-start",
    marginBottom: 12,
  },
  confidenceText: { 
    fontSize: 13, 
    fontWeight: "600", 
    color: "#1B5E3C" 
  },
  cardRow: { marginBottom: 12 },
  cardKey: { 
    fontWeight: "700", 
    color: "#1B5E3C", 
    fontSize: 15,
    marginBottom: 4,
  },
  cardValue: { 
    color: "#555", 
    fontSize: 14,
    lineHeight: 20,
  },
  cardListItem: { 
    color: "#555", 
    fontSize: 14,
    lineHeight: 20,
    marginLeft: 8,
    marginTop: 2,
  },
  contactButton: { 
    marginTop: 16, 
    backgroundColor: "#1B5E3C", 
    padding: 14, 
    borderRadius: 12, 
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    elevation: 2,
  },
  contactButtonText: { 
    color: "#fff", 
    fontWeight: "700",
    fontSize: 16,
  },
  
  footerContainer: { 
    backgroundColor: "#FFFFFF", 
    borderTopWidth: 1, 
    borderTopColor: "#E8E8E8",
    paddingBottom: 10,
  },
  disclaimer: {
    fontSize: 12,
    color: "#999",
    textAlign: "center",
    paddingTop: 8,
    paddingBottom: 4,
  },
  footer: { 
    paddingHorizontal: 16,
    paddingTop: 4,
  },
  previewBox: { 
    flexDirection: "row", 
    alignItems: "center", 
    backgroundColor: "#F0F0F0", 
    padding: 8,
    borderRadius: 12,
    marginBottom: 8,
    position: "relative",
  },
  previewImage: { 
    width: 60, 
    height: 60, 
    borderRadius: 8 
  },
  removeImageButton: {
    position: "absolute",
    top: 4,
    right: 4,
    backgroundColor: "rgba(0,0,0,0.6)",
    borderRadius: 12,
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  inputContainer: { 
    flexDirection: "row", 
    alignItems: "center", 
    backgroundColor: "#F5F5F5", 
    borderRadius: 28, 
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  textInput: { 
    flex: 1, 
    fontSize: 16, 
    paddingHorizontal: 12,
    paddingVertical: 10,
    maxHeight: 100,
    color: "#333",
  },
  plusButton: { 
    padding: 6,
  },
  sendButton: { 
    backgroundColor: "#1B5E3C",
    borderRadius: 24,
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 4,
  },
  
  modalOverlay: { 
    flex: 1, 
    justifyContent: "flex-end", 
    backgroundColor: "rgba(0,0,0,0.5)" 
  },
  modalContent: { 
    backgroundColor: "white", 
    padding: 24, 
    borderTopLeftRadius: 24, 
    borderTopRightRadius: 24,
    maxHeight: "70%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitle: { 
    fontSize: 22, 
    fontWeight: "700", 
    color: "#1B5E3C" 
  },
  modalOption: { 
    flexDirection: "row", 
    alignItems: "center", 
    paddingVertical: 16,
    paddingHorizontal: 12,
    backgroundColor: "#F8F9FA",
    borderRadius: 12,
    marginBottom: 12,
  },
  modalIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#E8F5E9",
    justifyContent: "center",
    alignItems: "center",
  },
  modalTextContainer: {
    flex: 1,
    marginLeft: 16,
  },
  modalOptionTitle: { 
    fontSize: 17, 
    fontWeight: "600", 
    color: "#1B5E3C",
    marginBottom: 2,
  },
  modalOptionDesc: {
    fontSize: 13,
    color: "#666",
  },
  
  sidebarOverlay: { 
    flex: 1, 
    flexDirection: "row", 
    backgroundColor: "rgba(0,0,0,0.4)" 
  },
  sidebar: { 
    width: 320, 
    backgroundColor: "#fff", 
    padding: 20,
  },
  sidebarHeader: { 
    flexDirection: "row", 
    justifyContent: "space-between", 
    alignItems: "center",
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E8E8E8",
  },
  sidebarTitle: { 
    fontSize: 24, 
    fontWeight: "700",
    color: "#1B5E3C",
  },
  newChatButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E8F5E9",
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 12,
    gap: 12,
  },
  newChatText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1B5E3C",
  },
  divider: {
    height: 1,
    backgroundColor: "#E8E8E8",
    marginVertical: 8,
  },
  historyItem: { 
    flexDirection: "row", 
    alignItems: "center", 
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 4,
    gap: 12,
  },
  historyItemText: { 
    fontSize: 15, 
    color: "#333",
    flex: 1,
  },
});