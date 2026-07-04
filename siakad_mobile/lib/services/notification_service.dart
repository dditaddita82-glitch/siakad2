import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import 'api_client.dart';

class NotificationService {
  static final NotificationService _instance = NotificationService._internal();
  factory NotificationService() => _instance;
  NotificationService._internal();

  final FirebaseMessaging _fcm = FirebaseMessaging.instance;
  final FlutterLocalNotificationsPlugin _localNotifications = FlutterLocalNotificationsPlugin();
  bool _isInitialized = false;

  static const AndroidNotificationChannel _channel = AndroidNotificationChannel(
    'high_importance_channel', // id
    'High Importance Announcements', // name
    description: 'This channel is used for important university announcements.', // description
    importance: Importance.max,
    playSound: true,
    enableVibration: true,
  );

  Future<void> init() async {
    if (_isInitialized) return;

    if (kIsWeb) {
      if (kDebugMode) {
        print('FCM: Skipping notification initialization on web platform.');
      }
      _isInitialized = true;
      return;
    }

    try {
      // 1. Request permission
      final settings = await _fcm.requestPermission(
        alert: true,
        announcement: false,
        badge: true,
        carPlay: false,
        criticalAlert: false,
        provisional: false,
        sound: true,
      );

      if (kDebugMode) {
        print('User granted notification permission: ${settings.authorizationStatus}');
      }

      // 2. Configure foreground notification presentation options
      await FirebaseMessaging.instance.setForegroundNotificationPresentationOptions(
        alert: true,
        badge: true,
        sound: true,
      );

      // 3. Initialize Flutter Local Notifications Plugin
      const AndroidInitializationSettings initializationSettingsAndroid =
          AndroidInitializationSettings('@mipmap/ic_launcher');
      const InitializationSettings initializationSettings = InitializationSettings(
        android: initializationSettingsAndroid,
      );
      await _localNotifications.initialize(settings: initializationSettings);

      // 4. Create high importance channel
      await _localNotifications
          .resolvePlatformSpecificImplementation<AndroidFlutterLocalNotificationsPlugin>()
          ?.createNotificationChannel(_channel);

      // 5. Listen to incoming foreground messages and display them as a heads-up pop up
      FirebaseMessaging.onMessage.listen((RemoteMessage message) {
        if (kDebugMode) {
          print('Got a message whilst in the foreground!');
          print('Message data: ${message.data}');
        }

        final notification = message.notification;
        if (notification != null) {
          if (kDebugMode) {
            print('Message also contained a notification: ${notification.title} - ${notification.body}');
          }
          
          // Display heads-up notification in foreground
          _localNotifications.show(
            id: notification.hashCode,
            title: notification.title,
            body: notification.body,
            notificationDetails: NotificationDetails(
              android: AndroidNotificationDetails(
                _channel.id,
                _channel.name,
                channelDescription: _channel.description,
                icon: '@mipmap/ic_launcher',
                importance: Importance.max,
                priority: Priority.high,
                playSound: true,
              ),
            ),
          );
        }
      });

      // 6. Listen to background/opened messages
      FirebaseMessaging.onMessageOpenedApp.listen((RemoteMessage message) {
        if (kDebugMode) {
          print('A new onMessageOpenedApp event was published!');
        }
      });

      _isInitialized = true;
    } catch (e) {
      if (kDebugMode) {
        print('Error initializing Firebase Messaging: $e');
      }
    }
  }

  // Retrieve and update the FCM Token on the backend and subscribe to topics
  Future<void> registerFcmToken(String role) async {
    if (kIsWeb) return;
    try {
      final token = await _fcm.getToken();
      if (token != null) {
        if (kDebugMode) {
          print('FCM Token: $token');
        }

        // Send token to backend
        final response = await ApiClient().post('/users/fcm-token', {'fcmToken': token});
        if (kDebugMode) {
          print('FCM Token update response code: ${response.statusCode}');
        }

        // Subscribe to the global 'semua' topic
        await _fcm.subscribeToTopic('semua');

        // Subscribe/Unsubscribe based on role
        if (role == 'MAHASISWA') {
          await _fcm.subscribeToTopic('mahasiswa');
          await _fcm.unsubscribeFromTopic('dosen');
        } else if (role == 'DOSEN') {
          await _fcm.subscribeToTopic('dosen');
          await _fcm.unsubscribeFromTopic('mahasiswa');
        }

        if (kDebugMode) {
          print('Successfully subscribed to FCM topics for role: $role');
        }
      }
    } catch (e) {
      if (kDebugMode) {
        print('Failed to register FCM token and subscribe: $e');
      }
    }
  }
}
