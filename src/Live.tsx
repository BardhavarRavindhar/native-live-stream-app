/* eslint-disable prettier/prettier */
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import React, { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { mediaDevices, MediaStream, RTCIceCandidate, RTCPeerConnection, RTCSessionDescription, RTCView } from 'react-native-webrtc';

const configuration = {
    iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
};

const Live = () => {
    const socketRef = useRef<Socket | null>(null);
    const pcRef = useRef<RTCPeerConnection | null>(null);
    const localStreamRef = useRef<MediaStream | null>(null);
    const remoteStreamRef = useRef<MediaStream | null>(null);
    const [cId, setCId] = useState<string>('');
    const [jId, setJid] = useState<string>('');
    const [initialScreen, setInitialScreen] = useState<boolean>(true);
    const [localStream, setLocalStream] = useState<MediaStream | null>(null);
    const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);

    const initializeSocket = () => {
        socketRef.current = io('http://192.168.96.181:3000');
        socketRef.current.on('connect', () => {
            console.log('Connected to the server', socketRef.current?.id);
        });

        socketRef.current.on('disconnect', () => {
            console.log('Disconnected from the server');
        });

        socketRef.current.on('offer', async data => {
            if (pcRef.current) {
                await pcRef.current.setRemoteDescription(new RTCSessionDescription(data));
                const answer = await pcRef.current.createAnswer();
                await pcRef.current.setLocalDescription(answer);
                socketRef.current?.emit('answer', { answer, roomId: cId });
            }
        });

        socketRef.current.on('answer', async data => {
            if (pcRef.current) {
                await pcRef.current.setRemoteDescription(new RTCSessionDescription(data));
            }
        });

        socketRef.current.on('candidate', async data => {
            const candidate = new RTCIceCandidate(data);
            await pcRef.current?.addIceCandidate(candidate);
        });

        socketRef.current.on('leave', handleLeave);
    };

    const initializePeerConnection = () => {
        if (!pcRef.current) {
            pcRef.current = new RTCPeerConnection(configuration);

            (pcRef as any).current.onicecandidate = (event: { candidate: any; }) => {
                if (event.candidate) {
                    socketRef.current?.emit('candidate', { candidate: event.candidate, roomId: cId });
                }
            };

            (pcRef.current as any).ontrack = (event: RTCTrackEvent) => {
                const [stream] = event.streams;
                setRemoteStream(stream);
                remoteStreamRef.current = stream;
            };
        }
    };

    const startLocalStream = async () => {
        try {
            const stream = await mediaDevices.getUserMedia({
                video: true,
                audio: true,
            });
            setLocalStream(stream);
            localStreamRef.current = stream;
            stream.getTracks().forEach(track => {
                pcRef.current?.addTrack(track, stream);
            });
        } catch (error) {
            console.error('Error accessing media devices.', error);
        }
    };

    useEffect(() => {
        initializeSocket();
        initializePeerConnection();
        startLocalStream();

        return () => {
            handleLeave();
            socketRef.current?.disconnect();
        };
    }, []);

    const handleSubmit = () => {
        if (cId.length === 0) {
            Alert.alert('Enter Room Id');
            return;
        }
        setInitialScreen(false);
        startCall();
    };

    const onJoin = () => {
        if (jId.length === 0) {
            Alert.alert('Enter Room Id');
            return;
        }
        setInitialScreen(false);
        joinRoom();
    };

    const onLeave = () => {
        setInitialScreen(true);
        setCId('');
        handleLeave();
    };

    const handleLeave = () => {
        if (localStreamRef.current) {
            localStreamRef.current.getTracks().forEach((track: { stop: () => any; }) => track.stop());
            setLocalStream(null);
        }
        if (remoteStreamRef.current) {
            remoteStreamRef.current.getTracks().forEach((track: { stop: () => any; }) => track.stop());
            setRemoteStream(null);
        }
        pcRef.current?.close();
        socketRef.current?.emit('leave', cId);
        pcRef.current = null;
    };

    const startCall = async () => {
        socketRef.current?.emit('join', cId);
        const offer = await (pcRef as any).current?.createOffer();
        await pcRef.current?.setLocalDescription(offer);
        socketRef.current?.emit('offer', { offer, roomId: cId });
    };

    const joinRoom = () => {
        socketRef.current?.emit('join', jId);
    };

    return (
        <>
            {initialScreen ? (
                <View style={styles.container}>
                    <TextInput
                        style={styles.input}
                        placeholder="Enter Room Id"
                        placeholderTextColor="#000000"
                        value={cId}
                        onChangeText={text => setCId(text)}
                    />
                    <TextInput
                        style={styles.input}
                        placeholder="Join Room Id"
                        placeholderTextColor="#000000"
                        value={jId}
                        onChangeText={text => setJid(text)}
                    />
                    <View style={styles.buttonContainer}>
                        <TouchableOpacity style={styles.button} onPress={handleSubmit}>
                            <Text>Host</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.button} onPress={onJoin}>
                            <Text>Join</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            ) : (
                <>
                    <View style={styles.streamContainer}>
                        {localStream && (
                            <RTCView
                                streamURL={localStream.toURL()}
                                style={styles.stream}
                                objectFit="cover"
                            />
                        )}
                        {remoteStream && (
                            <RTCView
                                streamURL={remoteStream.toURL()}
                                style={styles.stream}
                                objectFit="cover"
                            />
                        )}
                    </View>
                    <TouchableOpacity onPress={onLeave} style={styles.leave}>
                        <Text style={styles.text}>Leave</Text>
                    </TouchableOpacity>
                </>
            )}
        </>
    );
};

export default Live;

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
    buttonContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginHorizontal: 16,
    },
    button: {
        paddingHorizontal: 40,
        backgroundColor: 'skyblue',
        paddingVertical: 10,
        borderRadius: 5,
        marginHorizontal: 5,
        alignItems: 'center',
    },
    streamContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    stream: {
        width: '100%',
        height: '100%',
    },
    text: {
        color: '#ffffff',
        fontSize: 20,
    },
    leave: {
        backgroundColor: 'red',
        paddingHorizontal: 50,
        paddingVertical: 10,
        borderRadius: 5,
        position: 'absolute',
        bottom: 20,
        alignSelf: 'center',
    },
});
