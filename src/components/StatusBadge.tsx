import { View, Text, StyleSheet } from 'react-native';

import { Colors } from '@/constants/theme';

type Status = 'paid' | 'pending' | 'late' | 'active' | 'expired' | 'terminated' | 'open' | 'in_progress' | 'resolved';

const statusMap: Record<Status, { bg: string; text: string; border: string; label: string }> = {
  paid:        { bg: Colors.light.successBg,  text: Colors.light.successText,  border: Colors.light.successBorder,  label: 'Paid' },
  active:      { bg: Colors.light.successBg,  text: Colors.light.successText,  border: Colors.light.successBorder,  label: 'Active' },
  resolved:    { bg: Colors.light.successBg,  text: Colors.light.successText,  border: Colors.light.successBorder,  label: 'Resolved' },
  pending:     { bg: Colors.light.warningBg,  text: Colors.light.warningText,  border: Colors.light.warningBorder,  label: 'Pending' },
  in_progress: { bg: Colors.light.warningBg,  text: Colors.light.warningText,  border: Colors.light.warningBorder,  label: 'In Progress' },
  late:        { bg: Colors.light.errorBg,    text: Colors.light.errorText,    border: Colors.light.errorBorder,    label: 'Late' },
  expired:     { bg: Colors.light.errorBg,    text: Colors.light.errorText,    border: Colors.light.errorBorder,    label: 'Expired' },
  terminated:  { bg: Colors.light.errorBg,    text: Colors.light.errorText,    border: Colors.light.errorBorder,    label: 'Terminated' },
  open:        { bg: Colors.light.infoBg,     text: Colors.light.infoText,     border: Colors.light.infoBorder,     label: 'Open' },
};

export function StatusBadge({ status }: { status: Status }) {
  const s = statusMap[status];
  return (
    <View style={[styles.badge, { backgroundColor: s.bg, borderColor: s.border }]}>
      <Text style={[styles.label, { color: s.text }]}>{s.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: 99,
    paddingHorizontal: 10,
    paddingVertical: 2,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
  },
});
