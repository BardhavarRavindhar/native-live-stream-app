import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import React from 'react';
import {useSocket} from '../../context/SocketProvider';
import {useNavigation} from '@react-navigation/native';

const Home = () => {
  const [userName, setUserName] = React.useState('');
  const socket = useSocket();
  const navigation = useNavigation();

  const joinMainRoom = () => {
    if (userName.trim()) {
      socket.emit('join-main-room', userName);
      navigation.navigate('SingleRoom');
      setUserName('');
    } else {
      Alert.alert('Please enter a name');
    }
  };
  
  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Enter Your Name"
        placeholderTextColor="#000000"
        value={userName}
        onChangeText={text => setUserName(text)}
      />
      <TouchableOpacity style={styles.button} onPress={joinMainRoom}>
        <Text>Join</Text>
      </TouchableOpacity>
    </View>
  );
};

export default Home;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'pink',
  },
  input: {
    height: 50,
    backgroundColor: 'white',
    marginHorizontal: 16,
    marginVertical: 10,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderRadius: 5,
    borderColor: '#00000',
    color: '#000000',
  },
  button: {
    paddingHorizontal: 40,
    backgroundColor: 'skyblue',
    paddingVertical: 16,
    borderRadius: 5,
    marginHorizontal: 16,
    alignItems: 'center',
    marginVertical: 5,
  },
});
