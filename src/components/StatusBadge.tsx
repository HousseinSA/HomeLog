import { View, Text, StyleSheet } from 'react-native';

import { theme } from '@/constants/theme';

type Status = 'paid' | 'pending' | 'late' | 'active' | 'expired' | 'terminated' | 'open' | 'in_progress' | 'resolved';

const statusMap: Record<Status, { bg: string; text: string; border: string; label: string }> = {
  paid:        { bg: theme.light.successSoft,  text: theme.light.success,  border: theme.light.success,  label: 'Paid' },
  active:      { bg: theme.light.successSoft,  text: theme.light.success,  border: theme.light.success,  label: 'Active' },
  resolved:    { bg: theme.light.successSoft,  text: theme.light.success,  border: theme.light.success,  label: 'Resolved' },
  pending:     { bg: theme.light.warningSoft,  text: theme.light.warning,  border: theme.light.warning,  label: 'Pending' },
  in_progress: { bg: theme.light.warningSoft,  text: theme.light.warning,  border: theme.light.warning,  label: 'In Progress' },
  late:        { bg: theme.light.dangerSoft,   text: theme.light.danger,   border: theme.light.danger,   label: 'Late' },
  expired:     { bg: theme.light.dangerSoft,   text: theme.light.danger,   border: theme.light.danger,   label: 'Expired' },
  terminated:  { bg: theme.light.dangerSoft,   text: theme.light.danger,   border: theme.light.danger,   label: 'Terminated' },
  open:        { bg: theme.light.primarySoft,  text: theme.light.primary,  border: theme.light.primary,  label: 'Open' },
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
