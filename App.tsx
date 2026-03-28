import React, { useState, useEffect } from 'react';
import { 
  SafeAreaView, FlatList, Text, View, StyleSheet, 
  TextInput, ActivityIndicator, AppState, AppStateStatus 
} from 'react-native';

interface Post {
  id: number;
  title: string;
  body: string;
}

const App = () => {
  const [data, setData] = useState<Post[]>([]);
  const [filteredData, setFilteredData] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const fetchData = async () => {
    if (loading) return;
    setLoading(true);
    try {
      const response = await fetch(
        `https://jsonplaceholder.typicode.com/posts?_page=${page}&_limit=15`
      );
      const json = await response.json();
      const newData = [...data, ...json];
      setData(newData);
      if (search === '') {
        setFilteredData(newData);
      }
      setPage(prev => prev + 1);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
      if (nextAppState === 'active') {
        console.log('App active');
      }
    });
    return () => subscription.remove();
  }, []);

  const handleSearch = (text: string) => {
    setSearch(text);
    if (text === '') {
      setFilteredData(data);
    } else {
      const filtered = data.filter(item => 
        item.title.toLowerCase().includes(text.toLowerCase())
      );
      setFilteredData(filtered);
    }
  };

  const renderItem = ({ item }: { item: Post }) => (
    <View style={styles.card}>
      <Text style={styles.title}>{item.id}. {item.title}</Text>
      <Text style={styles.body}>{item.body.substring(0, 60)}...</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Product Browser</Text>
      
      <TextInput
        style={styles.searchBar}
        placeholder="Search products..."
        value={search}
        onChangeText={handleSearch}
        placeholderTextColor="#888"
      />

      <FlatList
        data={filteredData}
        keyExtractor={(item, index) => index.toString()}
        renderItem={renderItem}
        onEndReached={fetchData}
        onEndReachedThreshold={0.5}
        ListFooterComponent={loading ? <ActivityIndicator size="small" color="#007AFF" /> : null}
        contentContainerStyle={styles.listContent}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#f8f9fa' 
  },
  header: { 
    fontSize: 22, 
    fontWeight: '700', 
    padding: 20, 
    textAlign: 'center',
    color: '#333'
  },
  searchBar: {
    height: 45,
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    color: '#000'
  },
  listContent: {
    paddingBottom: 20
  },
  card: {
    backgroundColor: '#fff',
    padding: 16,
    marginVertical: 6,
    marginHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#eee',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  title: { 
    fontSize: 16, 
    fontWeight: 'bold', 
    color: '#222',
    textTransform: 'capitalize' 
  },
  body: { 
    fontSize: 14, 
    color: '#777', 
    marginTop: 4,
    lineHeight: 20
  },
});

export default App;