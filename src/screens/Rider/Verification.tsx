import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, ScrollView, Alert, Pressable } from 'react-native';
import { apiRequest } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

type Doc = { id: number; document_type: string; document_url: string; status: string };

export default function Verification({ navigation }: any) {
  const { token } = useAuth();
  const [docs, setDocs] = useState<Doc[]>([]);
  const [type, setType] = useState('ID Card');
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);

  const documentTypes = [
    'ID Card',
    'Driver License',
    'Passport',
    'Vehicle Registration',
    'Insurance Certificate'
  ];

  async function load() {
    if (!token) return;
    setLoading(true);
    try {
      const res = await apiRequest('/rider-docs', { headers: { Authorization: `Bearer ${token}` } });
      setDocs(res as Doc[]);
    } catch (error) {
      console.error('Error loading documents:', error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [token]);

  async function add() {
    if (!token || !url.trim()) {
      Alert.alert('Error', 'Please enter a document URL');
      return;
    }
    
    setLoading(true);
    try {
      await apiRequest('/rider-docs', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({ documentType: type, documentUrl: url })
      });
      setUrl('');
      load();
      Alert.alert('Success', 'Document submitted for verification');
    } catch (error) {
      Alert.alert('Error', 'Failed to submit document');
    } finally {
      setLoading(false);
    }
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved': return '#10B981';
      case 'pending': return '#F59E0B';
      case 'rejected': return '#EF4444';
      default: return '#6B7280';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved': return '✅';
      case 'pending': return '⏳';
      case 'rejected': return '❌';
      default: return '📄';
    }
  };

  const DocCard = ({ doc }: { doc: Doc }) => (
    <View style={styles.docCard}>
      <View style={styles.docHeader}>
        <Text style={styles.docType}>{doc.document_type}</Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(doc.status) + '20' }]}>
          <Text style={[styles.statusText, { color: getStatusColor(doc.status) }]}>
            {getStatusIcon(doc.status)} {doc.status}
          </Text>
        </View>
      </View>
      <Text style={styles.docUrl}>{doc.document_url}</Text>
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Verification Documents</Text>
        <Text style={styles.subtitle}>
          Upload your documents to get verified as a rider
        </Text>
      </View>

      <View style={styles.uploadSection}>
        <Text style={styles.sectionTitle}>Upload New Document</Text>
        
        <View style={styles.inputContainer}>
          <Text style={styles.inputLabel}>Document Type</Text>
          <View style={styles.typeSelector}>
            {documentTypes.map((docType) => (
              <Pressable
                key={docType}
                style={[
                  styles.typeOption,
                  type === docType && styles.typeOptionActive
                ]}
                onPress={() => setType(docType)}
              >
                <Text style={[
                  styles.typeOptionText,
                  type === docType && styles.typeOptionTextActive
                ]}>
                  {docType}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.inputLabel}>Document URL</Text>
          <TextInput
            placeholder="Enter document URL or upload link"
            value={url}
            onChangeText={setUrl}
            style={styles.urlInput}
            multiline
          />
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.submitButton,
            pressed && styles.submitButtonPressed,
            loading && styles.submitButtonDisabled
          ]}
          onPress={add}
          disabled={loading}
        >
          <Text style={styles.submitButtonText}>
            {loading ? 'Submitting...' : 'Submit Document'}
          </Text>
        </Pressable>
      </View>

      <View style={styles.documentsSection}>
        <Text style={styles.sectionTitle}>Your Documents</Text>
        
        {loading && docs.length === 0 ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Loading documents...</Text>
          </View>
        ) : docs.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No documents uploaded yet</Text>
            <Text style={styles.emptySubtext}>
              Upload your documents to get verified
            </Text>
          </View>
        ) : (
          docs.map((doc) => (
            <DocCard key={doc.id} doc={doc} />
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    lineHeight: 24,
  },
  uploadSection: {
    backgroundColor: '#FFFFFF',
    margin: 20,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 16,
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  typeSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  typeOption: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  typeOptionActive: {
    backgroundColor: '#F97316',
    borderColor: '#F97316',
  },
  typeOptionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  typeOptionTextActive: {
    color: '#FFFFFF',
  },
  urlInput: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    backgroundColor: '#FFFFFF',
    minHeight: 80,
    textAlignVertical: 'top',
  },
  submitButton: {
    backgroundColor: '#F97316',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  submitButtonPressed: {
    backgroundColor: '#EA580C',
  },
  submitButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  documentsSection: {
    padding: 20,
  },
  docCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  docHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  docType: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  docUrl: {
    fontSize: 14,
    color: '#6B7280',
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    fontSize: 16,
    color: '#6B7280',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
});


