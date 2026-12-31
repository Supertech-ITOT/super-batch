package com.supertech.superbatch.common.util;

import java.util.Comparator;

/**
 * Case-insensitive natural alphanumeric comparator so names like
 * "Reactor 2" come before "Reactor 10".
 */
public final class NaturalOrderComparator {

    public static final Comparator<String> STRING_COMPARATOR = NaturalOrderComparator::compare;

    private NaturalOrderComparator() {
    }

    public static int compare(String a, String b) {
        if (a == b) {
            return 0;
        }
        if (a == null) {
            return -1;
        }
        if (b == null) {
            return 1;
        }

        int i = 0;
        int j = 0;
        int lenA = a.length();
        int lenB = b.length();

        while (i < lenA && j < lenB) {
            char ca = a.charAt(i);
            char cb = b.charAt(j);

            if (Character.isDigit(ca) && Character.isDigit(cb)) {
                int startA = i;
                int startB = j;
                while (i < lenA && Character.isDigit(a.charAt(i))) {
                    i++;
                }
                while (j < lenB && Character.isDigit(b.charAt(j))) {
                    j++;
                }

                // Skip leading zeros for numeric magnitude comparison
                int nzA = startA;
                int nzB = startB;
                while (nzA < i - 1 && a.charAt(nzA) == '0') {
                    nzA++;
                }
                while (nzB < j - 1 && b.charAt(nzB) == '0') {
                    nzB++;
                }

                int digitsA = i - nzA;
                int digitsB = j - nzB;
                if (digitsA != digitsB) {
                    return Integer.compare(digitsA, digitsB);
                }
                for (int k = 0; k < digitsA; k++) {
                    char da = a.charAt(nzA + k);
                    char db = b.charAt(nzB + k);
                    if (da != db) {
                        return Character.compare(da, db);
                    }
                }
                // Tie-break on raw digit length (e.g. "01" vs "1")
                int rawDiff = Integer.compare(i - startA, j - startB);
                if (rawDiff != 0) {
                    return rawDiff;
                }
            } else {
                int charDiff = Character.compare(Character.toLowerCase(ca), Character.toLowerCase(cb));
                if (charDiff != 0) {
                    return charDiff;
                }
                i++;
                j++;
            }
        }
        return Integer.compare(lenA - i, lenB - j);
    }
}
