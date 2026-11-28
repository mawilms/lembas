<script setup lang="ts">
import { InstallAddon, UpdateAddon } from '@bindings/github.com/mawilms/lembas/app'
import type { Addon } from '@bindings/github.com/mawilms/lembas/internal'

const props = defineProps<{
    addons: Addon[]
    activeRow: number | null
}>()

const emit = defineEmits(['setActiveRow', 'resetRow'])
</script>

<template>
    <UScrollArea
        v-slot="{ item, index }"
        :items="props.addons"
        orientation="vertical"
        :virtualize="{
            gap: 16,
        }"
        class="p-4"
    >
        <AddonRow
            class="border cursor-pointer"
            :key="index"
            :addon="item"
            :class="{
                'border-primary': activeRow === index,
                'border-transparent': activeRow !== index,
            }"
            @click="emit('setActiveRow', index)"
        >
            <template v-slot:status>
                <button
                    v-if="item.hasUpdate"
                    class="bg-primary hover:bg-gold text-sm py-1 px-2 rounded cursor-pointer"
                    @click.stop="async () => await UpdateAddon(item.id)"
                >
                    Update
                </button>
                <button
                    v-else-if="!item.isInstalled"
                    class="bg-primary hover:bg-gold text-sm py-1 px-2 rounded cursor-pointer"
                    @click.stop="async () => await InstallAddon(item.id, false)"
                >
                    Install
                </button>
            </template>

            <template v-slot:center>
                <div class="flex min-w-0 flex-1 text-xs text-gray-300">
                    <span v-if="item.type === 'local'" class="min-w-0 truncate">{{
                        item.archiveName
                    }}</span>
                    <span v-else class="min-w-0 flex-1 truncate">{{ item.description }}</span>
                </div>
            </template>
        </AddonRow>
    </UScrollArea>

    <SelectPopover
        :addon="props.addons[activeRow!]!"
        :activeRow="activeRow"
        @reset-row="emit('resetRow')"
    />
</template>
