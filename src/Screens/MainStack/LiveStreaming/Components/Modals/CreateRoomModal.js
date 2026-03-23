import {
  Alert,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {useEffect} from 'react';
import socketManager from '../../services/SocketManager';

const CreateRoomModal = ({isVisible, onClose}) => {
  const [roomName, setRoomName] = React.useState('');

  const createSubRoom = () => {
    const seatNumber = 0;
    socketManager.onCreateSubRoom(
      roomName,
      seatNumber,
      socketManager.socket.id,
    );
    setRoomName('');
    onClose();
  };

  const onCloseed = () => {
    setRoomName('');
    onClose();
  };

  useEffect(() => {
    // Listen for sub-room error events from the server
    socketManager.onSubRoomError(errorMessage => {
      Alert.alert('Error', errorMessage); // Display the error message to the user
    });

    // Cleanup on component unmount
    return () => {
      socketManager.socket.off('sub-room-error');
    };
  }, []);

  return (
    <Modal visible={isVisible} transparent>
      <View style={styles.container}>
        <View
          style={{
            paddingHorizontal: 16,
            paddingVertical: 8,
            borderRadius: 5,
            backgroundColor: 'white',
          }}>
          <Text style={styles.title}>Create Room</Text>
          <TextInput
            style={styles.input}
            placeholder="enter room name"
            placeholderTextColor={'#000'}
            value={roomName}
            onChangeText={text => setRoomName(text)}
          />
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              marginHorizontal: 20,
            }}>
            <TouchableOpacity style={styles.button} onPress={createSubRoom}>
              <Text style={{color: '#000'}}>Save</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.button} onPress={onCloseed}>
              <Text style={{color: '#000'}}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default CreateRoomModal;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  title: {
    fontSize: 18,
    color: '#000',
    textAlign: 'center',
  },
  input: {
    backgroundColor: 'yellow',
    width: 250,
    marginVertical: 10,
    borderRadius: 10,
    color: '#000',
    paddingHorizontal: 10,
  },
  button: {
    paddingHorizontal: 30,
    paddingVertical: 10,
    alignSelf: 'center',
    backgroundColor: 'skyblue',
    borderRadius: 5,
    marginVertical: 10,
  },
});
