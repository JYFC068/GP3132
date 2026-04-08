import React, { useEffect, useMemo, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Linking,
    Modal,
    Platform,
    Pressable, SafeAreaView,
    ScrollView, StatusBar,
    StyleSheet,
    Text,
    TextInput, TouchableOpacity,
    View
} from 'react-native';

interface School {
    [key: string]: any;
}

const Index = () => {
    const [schools, setSchools] = useState<School[]>([]);
    const [filtered, setFiltered] = useState<School[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchText, setSearchText] = useState('');
    const [selectedDistrict, setSelectedDistrict] = useState('All');
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [isChinese, setIsChinese] = useState(false);
    const [selectedSchool, setSelectedSchool] = useState<School | null>(null);
    const [modalVisible, setModalVisible] = useState(false);

    const t = {
        title: isChinese ? "香港學校" : "HongKong School",
        searchPlaceholder: isChinese ? "搜尋名稱..." : "Search name...",
        loading: isChinese ? "載入中..." : "Loading...",
        noResult: isChinese ? "找不到相關學校" : "No results found",
        all: isChinese ? "全部" : "All",
        districtTitle: isChinese ? "分區" : "District",
        categoryTitle: isChinese ? "類別" : "Category",
        address: isChinese ? "地址" : "Address",
        gender: isChinese ? "學生性別" : "Students Gender",
        religion: isChinese ? "宗教" : "Religion",
        finance: isChinese ? "資助種類" : "Finance Type",
        call: isChinese ? "電話" : "Call",
        map: isChinese ? "地圖" : "Map",
        web: isChinese ? "網站" : "Web",
    };

    useEffect(() => {
        fetch('https://www.edb.gov.hk/attachment/en/student-parents/sch-info/sch-search/sch-location-info/SCH_LOC_EDB.json')
            .then((res) => res.json())
            .then((data: School[]) => {
                setSchools(data);
                setFiltered(data);
                setLoading(false);
            })
            .catch((err) => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    const districts = useMemo(() => {
        const list = schools.map(item => isChinese ? (item["分區"] || item["DISTRICT"]) : (item["DISTRICT"] || item["分區"]));
        const uniqueList = Array.from(new Set(list)).filter(Boolean) as string[];
        return ['All', ...uniqueList];
    }, [schools, isChinese]);

    const categories = useMemo(() => {
        const list = schools.map(item => isChinese ? (item["中文類別"] || item["ENGLISH CATEGORY"]) : (item["ENGLISH CATEGORY"] || item["中文類別"]));
        const uniqueList = Array.from(new Set(list)).filter(Boolean) as string[];
        return ['All', ...uniqueList];
    }, [schools, isChinese]);

    useEffect(() => {
        const result = schools.filter((item) => {
            const nameEn: string = item["ENGLISH NAME"] || "";
            const nameCh: string = item["中文名稱"] || "";
            const distEn: string = item["DISTRICT"] || "";
            const distCh: string = item["分區"] || "";
            const catEn: string = item["ENGLISH CATEGORY"] || "";
            const catCh: string = item["中文類別"] || "";

            const search = searchText.toLowerCase();
            const matchesSearch = nameEn.toLowerCase().includes(search) || nameCh.toLowerCase().includes(search);
            const matchesDist = selectedDistrict === 'All' || distEn === selectedDistrict || distCh === selectedDistrict;
            const matchesCat = selectedCategory === 'All' || catEn === selectedCategory || catCh === selectedCategory;

            return matchesSearch && matchesDist && matchesCat;
        });
        setFiltered(result);
    }, [searchText, selectedDistrict, selectedCategory, schools, isChinese]);

    // 解決 Parameter implicitly has an 'any' type 問題
    const openMap = (address: string | undefined) => {
        if (!address) return Alert.alert("Error", "No location data available.");
        const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
        Linking.openURL(url);
    };

    const openLink = (url: string | undefined) => {
        if (!url) return Alert.alert("Info", "This school does not have a website listed.");
        const formattedUrl = url.startsWith('http') ? url : `http://${url}`;
        Linking.openURL(formattedUrl).catch(() => Alert.alert("Error", "Cannot open website."));
    };

    const dialPhone = (phone: string | undefined) => {
        if (!phone) return Alert.alert("Info", "No phone number available.");
        Linking.openURL(`tel:${phone.toString().replace(/[^0-9]/g, '')}`);
    };

    const renderDetailModal = () => {
        if (!selectedSchool) return null;
        const s = selectedSchool;

        const address = isChinese ? s["中文地址"] : s["ENGLISH ADDRESS"];
        const phone = s["聯絡電話"] || s["CONTACT PHONE"];
        const website = s["網頁"] || s["WEBSITE"];

        return (
            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
                statusBarTranslucent={true}
            >
                <Pressable style={styles.modalOverlay} onPress={() => setModalVisible(false)}>
                    <Pressable style={styles.modalContent} onPress={(e) => e.stopPropagation()}>
                        <View style={styles.dragHandleContainer}><View style={styles.dragHandle} /></View>
                        <Text style={styles.modalTitle}>{isChinese ? s["中文名稱"] : s["ENGLISH NAME"]}</Text>
                        <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
                            <View style={styles.infoRow}>
                                <Text style={styles.infoLabel}>{t.address}:</Text>
                                <Text style={styles.infoValue}>{address}</Text>
                            </View>
                            <View style={styles.infoRow}>
                                <Text style={styles.infoLabel}>{t.gender}:</Text>
                                <Text style={styles.infoValue}>{isChinese ? s["就讀學生性別"] : s["STUDENTS GENDER"]}</Text>
                            </View>
                            <View style={styles.infoRow}>
                                <Text style={styles.infoLabel}>{t.finance}:</Text>
                                <Text style={styles.infoValue}>{isChinese ? s["資助種類"] : s["FINANCE TYPE"]}</Text>
                            </View>
                            <View style={styles.infoRow}>
                                <Text style={styles.infoLabel}>{t.religion}:</Text>
                                <Text style={styles.infoValue}>{isChinese ? s["宗教"] : s["RELIGION"]}</Text>
                            </View>
                            <View style={{ height: 20 }} />
                        </ScrollView>
                        <View style={styles.actionRow}>
                            <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#34a853' }]} onPress={() => dialPhone(phone)}>
                                <Text style={styles.actionText}>📞 {t.call}</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#ea4335' }]} onPress={() => openMap(address)}>
                                <Text style={styles.actionText}>📍 {t.map}</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#1a73e8' }]} onPress={() => openLink(website)}>
                                <Text style={styles.actionText}>🌐 {t.web}</Text>
                            </TouchableOpacity>
                        </View>
                    </Pressable>
                </Pressable>
            </Modal>
        );
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <StatusBar barStyle="dark-content" backgroundColor="#fff" />
            <View style={styles.headerRow}>
                <Text style={styles.header}>{t.title}</Text>
                <TouchableOpacity style={styles.langBtn} onPress={() => setIsChinese(!isChinese)}>
                    <Text style={styles.langBtnText}>{isChinese ? "English" : "中文"}</Text>
                </TouchableOpacity>
            </View>
            <TextInput style={styles.searchBar} placeholder={t.searchPlaceholder} value={searchText} onChangeText={setSearchText} />
            <View style={styles.filterSection}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
                    <Text style={styles.filterLabel}>{t.districtTitle}:</Text>
                    {districts.map(d => (
                        <TouchableOpacity key={d} style={[styles.filterBtn, selectedDistrict === d && styles.filterBtnActive]} onPress={() => setSelectedDistrict(d)}>
                            <Text style={[styles.filterBtnText, selectedDistrict === d && styles.filterBtnTextActive]}>{d === 'All' ? t.all : d}</Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
                    <Text style={styles.filterLabel}>{t.categoryTitle}:</Text>
                    {categories.map(c => (
                        <TouchableOpacity key={c} style={[styles.filterBtn, selectedCategory === c && styles.filterBtnActive]} onPress={() => setSelectedCategory(c)}>
                            <Text style={[styles.filterBtnText, selectedCategory === c && styles.filterBtnTextActive]}>{c === 'All' ? t.all : c}</Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>
            {loading ? (
                <View style={styles.center}><ActivityIndicator size="large" color="#1a73e8" /></View>
            ) : (
                <FlatList
                    data={filtered}
                    keyExtractor={(_, index) => index.toString()}
                    renderItem={({ item }) => (
                        <TouchableOpacity
                            style={styles.card}
                            onPress={() => {
                                setSelectedSchool(item);
                                setModalVisible(true);
                            }}
                        >
                            <Text style={styles.name}>{isChinese ? item["中文名稱"] : item["ENGLISH NAME"]}</Text>
                            <View style={styles.tagRow}>
                                <View style={styles.tag}><Text style={styles.tagText}>{isChinese ? item["中文類別"] : item["ENGLISH CATEGORY"]}</Text></View>
                                <View style={styles.distTag}><Text style={styles.distText}>{isChinese ? item["分區"] : item["DISTRICT"]}</Text></View>
                            </View>
                        </TouchableOpacity>
                    )}
                    ListEmptyComponent={<Text style={styles.emptyText}>{t.noResult}</Text>}
                />
            )}
            {renderDetailModal()}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#f8f9fa',
        paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center', padding: 15,
        backgroundColor: '#fff',
        elevation: 2
    },
    header: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1a73e8'
    },
    langBtn: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        backgroundColor: '#1a73e8',
        borderRadius: 20
    },
    langBtnText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: 'bold'
    },
    searchBar: {
        margin: 15,
        padding: 12,
        backgroundColor: '#fff',
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#eee',
        elevation: 2
    },
    filterSection: {
        backgroundColor: '#fff',
        paddingBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#eee'
    },
    filterScroll: {
        paddingLeft: 15,
        marginVertical: 5
    },
    filterLabel: {
        alignSelf: 'center',
        fontSize: 11,
        fontWeight: 'bold',
        color: '#666',
        marginRight: 10
    },
    filterBtn: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 15,
        backgroundColor: '#f1f3f4',
        marginRight: 8
    },
    filterBtnActive: {
        backgroundColor: '#1a73e8'
    },
    filterBtnText: {
        fontSize: 11,
        color: '#5f6368'
    },
    filterBtnTextActive: {
        color: '#fff',
        fontWeight: 'bold'
    },
    center: {
        flex: 1,
        justifyContent: 'center'
    },
    card: {
        backgroundColor: '#fff',
        marginHorizontal: 15,
        marginBottom: 12,
        padding: 15,
        borderRadius: 12,
        elevation: 3,
        borderLeftWidth: 5,
        borderLeftColor: '#1a73e8'
    },
    name: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#202124'
    },
    tagRow: {
        flexDirection: 'row',
        marginTop: 10
    },
    tag: {
        backgroundColor: '#e8f0fe',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
        marginRight: 8
    },
    tagText: {
        color: '#1a73e8',
        fontSize: 10,
        fontWeight: 'bold'
    },
    distTag: {
        backgroundColor: '#f1f3f4',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4
    },
    distText: {
        color: '#5f6368',
        fontSize: 10
    },
    emptyText: {
        textAlign: 'center',
        marginTop: 50,
        color: '#999'
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(44, 62, 80, 0.6)',
        justifyContent: 'flex-end'
    },
    modalContent: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 25,
        borderTopRightRadius: 25,
        paddingHorizontal: 20,
        paddingBottom: 40,
        paddingTop: 10,
        maxHeight: '75%',
        elevation: 20,
    },
    dragHandleContainer: {
        width: '100%',
        alignItems: 'center',
        paddingVertical: 12
    },
    dragHandle: {
        width: 40,
        height: 5,
        backgroundColor: '#e0e0e0',
        borderRadius: 10
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1a73e8',
        marginBottom: 20,
        textAlign: 'center'
    },
    modalScroll: {
        marginBottom: 20
    },
    infoRow: {
        marginBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#f1f3f4',
        paddingBottom: 8
    },
    infoLabel: {
        fontSize: 12,
        color: '#999',
        marginBottom: 4
    },
    infoValue: {
        fontSize: 14,
        color: '#333',
        lineHeight: 20
    },
    actionRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 10
    },
    actionBtn: {
        flex: 1,
        marginHorizontal: 5,
        padding: 12,
        borderRadius: 10,
        alignItems: 'center'
    },
    actionText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 14
    }
});

export default Index;