'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppSelector } from '@/lib/store/hooks';
import { createFeedbackGroup } from '@/lib/services/feedback-group.service';
import { getAllFeedbackTypes } from '@/lib/services/feedback-type.service';
import { doc, updateDoc, Timestamp } from 'firebase/firestore';
import { db } from '@/config/firebase';
import { CreateFeedbackGroupInput, FeedbackType, GroupTypeEntry, AssignedFeedbackType } from '@/lib/types/feedback-dynamic.types';

interface FormState {
    name: string;
    description: string;
    isActive: boolean;
    priority: number;
}

const DEFAULT_FORM: FormState = {
    name: '',
    description: '',
    isActive: true,
    priority: 1,
};

export function useAddFeedbackGroupForm() {
    const router = useRouter();
    const { user } = useAppSelector((state) => state.auth);

    const [form, setForm] = useState<FormState>(DEFAULT_FORM);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // All available types from the library (loaded once on mount)
    const [allTypes, setAllTypes] = useState<FeedbackType[]>([]);
    const [typesLoading, setTypesLoading] = useState(true);

    // Pending assignments (typeId, order, isActive)
    const [pendingEntries, setPendingEntries] = useState<GroupTypeEntry[]>([]);

    useEffect(() => {
        getAllFeedbackTypes()
            .then(setAllTypes)
            .catch(() => setAllTypes([]))
            .finally(() => setTypesLoading(false));
    }, []);

    const updateField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
        setForm((prev) => ({ ...prev, [key]: value }));
    };

    const validate = (): string | null => {
        if (!form.name.trim()) return 'Group name is required.';
        if (form.priority < 1) return 'Priority must be at least 1.';
        if (pendingEntries.length === 0) return 'At least one feedback type must be assigned.';
        return null;
    };

    // Add a type to the pending selection
    const addPendingType = (typeId: string) => {
        setPendingEntries((prev) => {
            if (prev.some(e => e.typeId === typeId)) return prev;
            const newEntry: GroupTypeEntry = {
                typeId,
                isActive: true
            };
            return [...prev, newEntry];
        });
    };

    // Remove a type from the pending selection
    const removePendingType = (typeId: string) => {
        setPendingEntries((prev) => prev.filter((e) => e.typeId !== typeId));
    };



    // Handle toggling active state
    const handleToggleAssignment = (typeId: string, isActive: boolean) => {
        setPendingEntries(prev => prev.map(e => 
            e.typeId === typeId ? { ...e, isActive } : e
        ));
    };

    const handleSubmit = async () => {
        if (!user) return;
        const validationError = validate();
        if (validationError) {
            setError(validationError);
            return;
        }
        try {
            setIsSubmitting(true);
            setError(null);
            
            // Step 1: Create the group (assignedTypes will be passed in)
            const input: CreateFeedbackGroupInput = {
                name: form.name.trim(),
                description: form.description.trim(),
                isActive: form.isActive,
                priority: form.priority,
                createdBy: user.id,
            };

            // Note: createFeedbackGroup service currently initializes assignedTypes to empty array.
            // We need to update the group with our pending entries after creation.
            const newGroupId = await createFeedbackGroup(input);
            
            // Step 2: Update the newly created group with our finalized entries
            // We use the group document reference to set the assignedTypes
            const groupRef = doc(db, 'feedback_groups', newGroupId);
            await updateDoc(groupRef, {
                assignedTypes: pendingEntries,
                updatedAt: Timestamp.now()
            });

            router.push(`/feedback-system/groups/view/${newGroupId}`);
        } catch (err: any) {
            setError(err.message || 'Failed to create group');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleCancel = () => {
        router.push('/feedback-system/groups');
    };

    // Types not yet in pendingEntries = available to pick
    const selectedIds = pendingEntries.map(e => e.typeId);
    const availableTypes = allTypes.filter((t) => !selectedIds.includes(t.id));
    
    // Enriched AssignedFeedbackType[] for components like AssignmentPanel
    const pendingTypes: AssignedFeedbackType[] = pendingEntries.map(entry => {
        const type = allTypes.find(t => t.id === entry.typeId);
        if (!type) return null;
        return {
            ...type,
            assignmentIsActive: entry.isActive
        };
    }).filter(Boolean) as AssignedFeedbackType[];

    return {
        form, updateField,
        isSubmitting, error,
        handleSubmit, handleCancel,
        resetForm: () => { setForm(DEFAULT_FORM); setPendingEntries([]); },
        // Type selection
        allTypes,
        availableTypes,
        pendingTypes,
        pendingTypeIds: selectedIds, // for backwards compatibility in page if needed
        typesLoading,
        addPendingType,
        removePendingType,
        handleToggleAssignment
    };
}
