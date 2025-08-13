import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, TextInput, ScrollView, Alert } from 'react-native';
import { Edit3, Trash2, Plus, BookOpen, Tag } from 'lucide-react-native';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../constants/DesignTokens';

interface StudyNote {
  id: string;
  reference: string;
  content: string;
  tags: string[];
  timestamp: number;
  lastModified: number;
}

interface BibleStudyNotesProps {
  notes: StudyNote[];
  onAddNote: (note: Omit<StudyNote, 'id' | 'timestamp' | 'lastModified'>) => void;
  onUpdateNote: (id: string, updates: Partial<StudyNote>) => void;
  onDeleteNote: (id: string) => void;
  onNotePress: (note: StudyNote) => void;
}

export const BibleStudyNotes: React.FC<BibleStudyNotesProps> = ({
  notes,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
  onNotePress,
}) => {
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [newNote, setNewNote] = useState({
    reference: '',
    content: '',
    tags: [] as string[],
  });
  const [editingNote, setEditingNote] = useState<StudyNote | null>(null);

  const handleAddNote = () => {
    if (!newNote.reference.trim() || !newNote.content.trim()) {
      Alert.alert('Missing Information', 'Please fill in both reference and content.');
      return;
    }

    onAddNote(newNote);
    setNewNote({ reference: '', content: '', tags: [] });
    setIsAddingNote(false);
  };

  const handleStartEdit = (note: StudyNote) => {
    setEditingNoteId(note.id);
    setEditingNote(note);
  };

  const handleSaveEdit = () => {
    if (!editingNote) return;

    onUpdateNote(editingNote.id, {
      content: editingNote.content,
      tags: editingNote.tags,
      lastModified: Date.now(),
    });

    setEditingNoteId(null);
    setEditingNote(null);
  };

  const handleDeleteNote = (id: string) => {
    Alert.alert(
      'Delete Note',
      'Are you sure you want to delete this note?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => onDeleteNote(id) },
      ]
    );
  };

  const addTag = (note: StudyNote, tag: string) => {
    if (tag.trim() && !note.tags.includes(tag.trim())) {
      const updatedTags = [...note.tags, tag.trim()];
      onUpdateNote(note.id, { tags: updatedTags, lastModified: Date.now() });
    }
  };

  const removeTag = (note: StudyNote, tagToRemove: string) => {
    const updatedTags = note.tags.filter(tag => tag !== tagToRemove);
    onUpdateNote(note.id, { tags: updatedTags, lastModified: Date.now() });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>📝 Study Notes</Text>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => setIsAddingNote(!isAddingNote)}
        >
          <Plus size={20} color={Colors.white} />
        </TouchableOpacity>
      </View>

      {isAddingNote && (
        <View style={styles.addNoteForm}>
          <TextInput
            style={styles.input}
            placeholder="Bible Reference (e.g., John 3:16)"
            value={newNote.reference}
            onChangeText={(text) => setNewNote({ ...newNote, reference: text })}
          />
          <TextInput
            style={[styles.input, styles.contentInput]}
            placeholder="Write your study notes here..."
            value={newNote.content}
            onChangeText={(text) => setNewNote({ ...newNote, content: text })}
            multiline
            numberOfLines={4}
          />
          <View style={styles.formActions}>
            <TouchableOpacity 
              style={styles.cancelButton}
              onPress={() => setIsAddingNote(false)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.saveButton}
              onPress={handleAddNote}
            >
              <Text style={styles.saveButtonText}>Save Note</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <ScrollView style={styles.notesList} showsVerticalScrollIndicator={false}>
        {notes.length === 0 ? (
          <View style={styles.emptyState}>
            <BookOpen size={48} color={Colors.neutral[400]} />
            <Text style={styles.emptyStateText}>No study notes yet</Text>
            <Text style={styles.emptyStateSubtext}>
              Start taking notes on your Bible study journey
            </Text>
          </View>
        ) : (
          notes.map((note) => (
            <TouchableOpacity
              key={note.id}
              style={styles.noteItem}
              onPress={() => onNotePress(note)}
            >
              <View style={styles.noteHeader}>
                <Text style={styles.noteReference}>{note.reference}</Text>
                <View style={styles.noteActions}>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => handleStartEdit(note)}
                  >
                    <Edit3 size={16} color={Colors.neutral[600]} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => handleDeleteNote(note.id)}
                  >
                    <Trash2 size={16} color={Colors.error[500]} />
                  </TouchableOpacity>
                </View>
              </View>

              {editingNoteId === note.id && editingNote ? (
                <View style={styles.editForm}>
                  <TextInput
                    style={[styles.input, styles.contentInput]}
                    value={editingNote.content}
                    onChangeText={(text) => setEditingNote({ ...editingNote, content: text })}
                    multiline
                    numberOfLines={4}
                  />
                  <View style={styles.formActions}>
                    <TouchableOpacity 
                      style={styles.cancelButton}
                      onPress={() => setEditingNoteId(null)}
                    >
                      <Text style={styles.cancelButtonText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                      style={styles.saveButton}
                      onPress={handleSaveEdit}
                    >
                      <Text style={styles.saveButtonText}>Save</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <>
                  <Text style={styles.noteContent} numberOfLines={3}>
                    {note.content}
                  </Text>
                  
                  {note.tags.length > 0 && (
                    <View style={styles.tagsContainer}>
                      {note.tags.map((tag, index) => (
                        <View key={index} style={styles.tag}>
                          <Tag size={12} color={Colors.primary[600]} />
                          <Text style={styles.tagText}>{tag}</Text>
                          <TouchableOpacity
                            onPress={() => removeTag(note, tag)}
                            style={styles.removeTagButton}
                          >
                            <Text style={styles.removeTagText}>×</Text>
                          </TouchableOpacity>
                        </View>
                      ))}
                    </View>
                  )}
                  
                  <Text style={styles.noteTimestamp}>
                    {new Date(note.lastModified).toLocaleDateString()}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  title: {
    fontSize: 20,
    fontWeight: Typography.weights.bold,
    color: Colors.neutral[800],
  },
  addButton: {
    backgroundColor: Colors.primary[600],
    padding: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  addNoteForm: {
    backgroundColor: Colors.glass.card,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.md,
    ...Shadows.small,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.neutral[300],
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
    fontSize: 16,
    color: Colors.neutral[700],
    marginBottom: Spacing.sm,
  },
  contentInput: {
    height: 100,
    textAlignVertical: 'top',
  },
  formActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: Spacing.sm,
  },
  cancelButton: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.neutral[300],
  },
  cancelButtonText: {
    color: Colors.neutral[600],
    fontSize: 14,
    fontWeight: Typography.weights.medium,
  },
  saveButton: {
    backgroundColor: Colors.primary[600],
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  saveButtonText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: Typography.weights.medium,
  },
  notesList: {
    flex: 1,
  },
  noteItem: {
    backgroundColor: Colors.glass.card,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.md,
    ...Shadows.small,
  },
  noteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  noteReference: {
    fontSize: 16,
    fontWeight: Typography.weights.bold,
    color: Colors.primary[600],
  },
  noteActions: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  actionButton: {
    padding: Spacing.xs,
  },
  editForm: {
    marginTop: Spacing.sm,
  },
  noteContent: {
    fontSize: 16,
    color: Colors.neutral[700],
    lineHeight: 22,
    marginBottom: Spacing.sm,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary[100],
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
    gap: Spacing.xs,
  },
  tagText: {
    fontSize: 12,
    color: Colors.primary[700],
    fontWeight: Typography.weights.medium,
  },
  removeTagButton: {
    marginLeft: Spacing.xs,
  },
  removeTagText: {
    color: Colors.error[500],
    fontSize: 14,
    fontWeight: Typography.weights.bold,
  },
  noteTimestamp: {
    fontSize: 12,
    color: Colors.neutral[500],
    fontStyle: 'italic',
    textAlign: 'right',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  emptyStateText: {
    fontSize: 20,
    fontWeight: Typography.weights.bold,
    color: Colors.neutral[800],
    marginTop: Spacing.md,
    marginBottom: Spacing.xs,
  },
  emptyStateSubtext: {
    fontSize: 16,
    color: Colors.neutral[600],
    textAlign: 'center',
  },
});


