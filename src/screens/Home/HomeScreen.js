import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {useCallback} from 'react';
import {useNavigation} from '@react-navigation/native';
import socketManager from '../../services/SocketManager';
import { useStream } from '../../context/StreamContext';
import webRTCManagerLive from '../../services/WebRTCManagerLive';

const HomeScreen = () => {
  const [userName, setUserName] = React.useState('');
  const navigation = useNavigation();
  const { setLocalStream } = useStream();

  const joinMainRoom = () => {
    if (userName.trim()) {
      const mainRoom = 'main-room';
      socketManager.joinMainRoom(userName, mainRoom);
      navigation.navigate('SingleRoom');
      setUserName('');
    } else {
      Alert.alert('Please enter a name');
    }
  };

  const createMainRoom = useCallback(async () => {
    const mainRoom = 'main-room';
    const stream = await webRTCManagerLive.startLocalStream();
    setLocalStream(stream);
    socketManager.createMainRoom(mainRoom);
    navigation.navigate('SingleRoom');
  }, []);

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
      <TouchableOpacity style={styles.button} onPress={createMainRoom}>
        <Text>Host</Text>
      </TouchableOpacity>
    </View>
  );
};

export default HomeScreen;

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
