import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {useCallback, useEffect, useState} from 'react';
import {useSocket} from '../context/SocketProvider';
import {useNavigation} from '@react-navigation/native';

const Home = () => {
  const [email, setEmail] = useState('');
  const [room, setRoom] = useState('');
  const [isHost, setIsHost] = useState(false);
  const socket = useSocket();
  const navigation = useNavigation();

  const onJoin = useCallback(
    type => {
      if (type === 'host') {
        setIsHost(true);
      }
        socket.emit('room:join', {email, room}); 
    },
    [socket, email, room],
  );

  const handleJoinRoom = useCallback(
    data => {
      const {email, room} = data;
      navigation.navigate('Room', {room, isHost});
    },
    [navigation, isHost],
  );

  useEffect(() => {
    socket.on('room:join', handleJoinRoom);
    return () => {
      socket.off('room:join', handleJoinRoom);
    };
  }, [socket, handleJoinRoom]);

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Enter Email"
        placeholderTextColor="#000000"
        value={email}
        onChangeText={text => setEmail(text)}
      />
      <TextInput
        style={styles.input}
        placeholder="Enter Room Id"
        placeholderTextColor="#000000"
        value={room}
        onChangeText={text => setRoom(text)}
      />
      <TouchableOpacity style={styles.button} onPress={() => onJoin('host')}>
        <Text>Host</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.button} onPress={() => onJoin('join')}>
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
