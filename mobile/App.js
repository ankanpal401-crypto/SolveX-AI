import React, { useState } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
    StatusBar,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
    Alert,
} from "react-native";

// IMPORTANT: Replace this with your deployed Flask backend URL.
// Example: https://your-backend.onrender.com
const API_URL = "https://YOUR-BACKEND-URL";

export default function App() {
    const [message, setMessage] = useState("");
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(false);

    const suggestions = [{
            icon: "✦",
            title: "Ask anything",
            subtitle: "Get clear answers to your questions",
            prompt: "I have a question.",
        },
        {
            icon: "⌘",
            title: "Code assistant",
            subtitle: "Write, explain and debug code",
            prompt: "Help me with coding.",
        },
        {
            icon: "▤",
            title: "Document assistant",
            subtitle: "Understand your documents",
            prompt: "Help me understand a document.",
        },
        {
            icon: "◎",
            title: "Study assistant",
            subtitle: "Learn topics step by step",
            prompt: "Help me study a topic.",
        },
    ];

    const sendMessage = async() => {
        const question = message.trim();

        if (!question || loading) {
            return;
        }

        if (API_URL.includes("YOUR-BACKEND-URL")) {
            Alert.alert(
                "Backend URL required",
                "Replace API_URL in App.js with your deployed Flask backend URL."
            );
            return;
        }

        setMessages((previous) => [
            ...previous,
            { id: Date.now().toString(), text: question, sender: "user" },
        ]);

        setMessage("");
        setLoading(true);

        try {
            const response = await fetch(`${API_URL}/api/chat`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                },
                body: JSON.stringify({
                    message: question,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error || data.message || `Server error: ${response.status}`
                );
            }

            const answer =
                data.response ||
                data.reply ||
                data.answer ||
                data.message;

            if (typeof answer !== "string" || !answer.trim()) {
                throw new Error(
                    "The backend response format was unexpected. Check your Flask /api/chat route."
                );
            }

            setMessages((previous) => [
                ...previous,
                {
                    id: `${Date.now()}-ai`,
                    text: answer,
                    sender: "ai",
                },
            ]);
        } catch (error) {
            setMessages((previous) => [
                ...previous,
                {
                    id: `${Date.now()}-error`,
                    text: `Sorry, I couldn't get a response. ${error.message}`,
                    sender: "error",
                },
            ]);
        } finally {
            setLoading(false);
        }
    };

    return ( 
        <KeyboardAvoidingViews style={styles.container}
  behavior={Platform.OS === "ios" ? "padding" : "height"}
  keyboardVerticalOffset={Platform.OS === "ios" ? 10 : 0}
>
    
</KeyboardAvoidingView>
        <
        StatusBar barStyle = "light-content"
        backgroundColor = "#0B1020" / > 

        { /* Header */ } <
        View style = { styles.header } >
        <
        View style = { styles.logo } >
        <
        Text style = { styles.logoText } > ✦ < /Text> <
        /View>

        <
        View style = { styles.brand } >
        <
        Text style = { styles.brandName } > SolveX AI < /Text> <
        Text style = { styles.brandSubtitle } > YOUR AI ASSISTANT < /Text> <
        /View>

        <
        View style = { styles.menuButton } >
        <
        Text style = { styles.menuText } > ☰ < /Text> <
        /View> <
        /View>

        { /* Main content */ } <
        ScrollView style = { styles.scroll }
        contentContainerStyle = { styles.content }
        keyboardShouldPersistTaps = "handled" >
        {
            messages.length === 0 ? ( <
                >
                <
                View style = { styles.welcome } >
                <
                View style = { styles.sparkle } >
                <
                Text style = { styles.sparkleText } > ✦ < /Text> <
                /View>

                <
                Text style = { styles.heading } > Hello, there! < /Text> <
                Text style = { styles.description } >
                What would you like to explore today ?
                <
                /Text> <
                Text style = { styles.description } >
                I 'm your intelligent AI companion. <
                /Text> <
                /View>

                <
                Text style = { styles.sectionTitle } > EXPLORE SOLVEX AI < /Text>

                <
                View style = { styles.grid } > {
                    suggestions.map((item, index) => ( <
                        TouchableOpacity key = { index }
                        style = { styles.card }
                        onPress = {
                            () => setMessage(item.prompt) } >
                        <
                        View style = { styles.cardIcon } >
                        <
                        Text style = { styles.cardIconText } > { item.icon } < /Text> <
                        /View>

                        <
                        Text style = { styles.cardTitle } > { item.title } < /Text> <
                        Text style = { styles.cardSubtitle } > { item.subtitle } < /Text> <
                        /TouchableOpacity>
                    ))
                } <
                /View>

                <
                View style = { styles.infoBox } >
                <
                Text style = { styles.infoIcon } > ✧ < /Text> <
                View style = { styles.infoContent } >
                <
                Text style = { styles.infoTitle } > Powered by Gemini AI < /Text> <
                Text style = { styles.infoDescription } >
                Your intelligent workspace
                for learning, creating and solving. <
                /Text> <
                /View> <
                /View> <
                />
            ) : ( <
                View style = { styles.chatContainer } > {
                    messages.map((item) => ( <
                        View key = { item.id }
                        style = {
                            [
                                styles.messageBubble,
                                item.sender === "user" ?
                                styles.userBubble :
                                item.sender === "error" ?
                                styles.errorBubble :
                                styles.aiBubble,
                            ]
                        } >
                        <
                        Text style = { styles.senderLabel } > {
                            item.sender === "user" ?
                            "YOU" :
                                item.sender === "error" ?
                                "NOTICE" :
                                "SOLVEX AI"
                        } <
                        /Text>

                        <
                        Text style = { styles.messageText } > { item.text } < /Text> <
                        /View>
                    ))
                }

                {
                    loading && ( <
                        View style = { styles.loadingBox } >
                        <
                        ActivityIndicator color = "#B5A5FF"
                        size = "small" / >
                        <
                        Text style = { styles.loadingText } >
                        SolveX AI is thinking... <
                        /Text> <
                        /View>
                    )
                } <
                /View>
            )
        } <
        /ScrollView>

        { /* Message composer */ } <
        View style = { styles.composer } >
        <
        View style = { styles.inputBox } >
        <
        TextInput style = { styles.input }
        placeholder = "Ask SolveX anything..."
        placeholderTextColor = "#858BA0"
        value = { message }
        onChangeText = { setMessage }
        multiline editable = {!loading }
        />

        <
        TouchableOpacity style = {
            [
                styles.sendButton,
                loading && styles.disabledButton,
            ]
        }
        onPress = { sendMessage }
        disabled = { loading } >
        {
            loading ? ( <
                ActivityIndicator color = "#FFFFFF"
                size = "small" / >
            ) : ( <
                Text style = { styles.sendText } > ↑ < /Text>
            )
        } <
        /TouchableOpacity> <
        /View>

        <
        Text style = { styles.footer } >
        SolveX AI can make mistakes.Verify important information. <
        /Text> <
        /View> <
        /KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#0B1020",
    },
    header: {
        height: 72,
        paddingHorizontal: 20,
        flexDirection: "row",
        alignItems: "center",
        borderBottomWidth: 1,
        borderBottomColor: "#202941",
    },
    logo: {
        width: 42,
        height: 42,
        borderRadius: 14,
        backgroundColor: "#6755DB",
        justifyContent: "center",
        alignItems: "center",
    },
    logoText: {
        color: "#FFFFFF",
        fontSize: 25,
    },
    brand: {
        marginLeft: 12,
        flex: 1,
    },
    brandName: {
        color: "#FFFFFF",
        fontSize: 19,
        fontWeight: "800",
    },
    brandSubtitle: {
        color: "#969BB1",
        fontSize: 9,
        letterSpacing: 2,
        marginTop: 2,
    },
    menuButton: {
        width: 40,
        height: 40,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#1A2238",
        borderRadius: 12,
    },
    menuText: {
        color: "#FFFFFF",
        fontSize: 22,
    },
    scroll: {
        flex: 1,
    },
    content: {
        padding: 20,
        paddingBottom: 30,
    },
    welcome: {
        alignItems: "center",
        marginTop: 35,
        marginBottom: 42,
    },
    sparkle: {
        width: 64,
        height: 64,
        borderRadius: 22,
        backgroundColor: "#25204A",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 20,
    },
    sparkleText: {
        fontSize: 35,
        color: "#B5A5FF",
    },
    heading: {
        color: "#FFFFFF",
        fontSize: 31,
        fontWeight: "800",
        marginBottom: 12,
    },
    description: {
        color: "#A1A8BD",
        fontSize: 14,
        textAlign: "center",
        lineHeight: 23,
    },
    sectionTitle: {
        color: "#929AB2",
        fontSize: 11,
        fontWeight: "800",
        letterSpacing: 2,
        marginBottom: 15,
    },
    grid: {
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "space-between",
    },
    card: {
        width: "48%",
        minHeight: 155,
        backgroundColor: "#151D32",
        borderRadius: 18,
        borderWidth: 1,
        borderColor: "#26314B",
        padding: 15,
        marginBottom: 13,
    },
    cardIcon: {
        width: 37,
        height: 37,
        borderRadius: 12,
        backgroundColor: "#30295A",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 13,
    },
    cardIconText: {
        color: "#C2B6FF",
        fontSize: 21,
    },
    cardTitle: {
        color: "#FFFFFF",
        fontSize: 14,
        fontWeight: "700",
        marginBottom: 7,
    },
    cardSubtitle: {
        color: "#929BB1",
        fontSize: 11,
        lineHeight: 17,
    },
    infoBox: {
        backgroundColor: "#191D3A",
        borderRadius: 16,
        borderWidth: 1,
        borderColor: "#38315F",
        padding: 15,
        flexDirection: "row",
        alignItems: "center",
        marginTop: 12,
    },
    infoIcon: {
        color: "#B9A9FF",
        fontSize: 28,
        marginRight: 13,
    },
    infoContent: {
        flex: 1,
    },
    infoTitle: {
        color: "#D5CBFF",
        fontSize: 13,
        fontWeight: "700",
        marginBottom: 5,
    },
    infoDescription: {
        color: "#A0A5BB",
        fontSize: 11,
        lineHeight: 17,
    },
    chatContainer: {
        paddingTop: 10,
    },
    messageBubble: {
        padding: 15,
        borderRadius: 16,
        marginBottom: 14,
        maxWidth: "92%",
    },
    userBubble: {
        alignSelf: "flex-end",
        backgroundColor: "#39316C",
        borderBottomRightRadius: 4,
    },
    aiBubble: {
        alignSelf: "flex-start",
        backgroundColor: "#151D32",
        borderWidth: 1,
        borderColor: "#303B56",
        borderBottomLeftRadius: 4,
    },
    errorBubble: {
        alignSelf: "flex-start",
        backgroundColor: "#40212D",
        borderWidth: 1,
        borderColor: "#794052",
    },
    senderLabel: {
        color: "#B5A5FF",
        fontSize: 10,
        fontWeight: "800",
        letterSpacing: 1,
        marginBottom: 8,
    },
    messageText: {
        color: "#FFFFFF",
        fontSize: 14,
        lineHeight: 22,
    },
    loadingBox: {
        flexDirection: "row",
        alignItems: "center",
        padding: 12,
    },
    loadingText: {
        color: "#A1A8BD",
        marginLeft: 10,
        fontSize: 13,
    },
    composer: {
        paddingHorizontal: 15,
        paddingTop: 12,
        paddingBottom: Platform.OS === "ios" ? 25 : 12,
        backgroundColor: "#0B1020",
        borderTopWidth: 1,
        borderTopColor: "#202941",
    },
    inputBox: {
        minHeight: 55,
        borderRadius: 18,
        backgroundColor: "#171F34",
        borderWidth: 1,
        borderColor: "#35405A",
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 10,
    },
    input: {
        flex: 1,
        color: "#FFFFFF",
        fontSize: 14,
        paddingHorizontal: 8,
        maxHeight: 90,
        paddingVertical: 10,
    },
    sendButton: {
        width: 36,
        height: 36,
        borderRadius: 12,
        backgroundColor: "#725CE5",
        justifyContent: "center",
        alignItems: "center",
    },
    disabledButton: {
        opacity: 0.6,
    },
    sendText: {
        color: "#FFFFFF",
        fontSize: 24,
        fontWeight: "700",
    },
    footer: {
        color: "#707990",
        textAlign: "center",
        fontSize: 9,
        marginTop: 10,
    },
});