<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  Badge, Banner, Block, Button, CheckBox, InputSelect, InputText, InputTextArea, Modal, RadioButton, RadioGroup,
  Switch, Tooltip, useSnackbar,
} from '@kevincastle/citadel-vue';
import { DAYS, INITIAL, fakeRequest, same, type Prefs } from './pilot';

const { notify } = useSnackbar();
const saved = ref<Prefs>({ ...INITIAL });
const draft = ref<Prefs>({ ...INITIAL });
const nameError = ref<string>();
const busy = ref(false);
const saveFailed = ref(false);
const failSave = ref(false);
const confirmDiscard = ref(false);
const preview = ref(false);
const previewPending = ref(false);
const previewError = ref(false);
const failPreview = ref(false);
const nameField = ref<InstanceType<typeof InputText>>();
const saveButton = ref<InstanceType<typeof Button>>();

const dirty = computed(() => !same(draft.value, saved.value));

async function save() {
  busy.value = true;
  try {
    await fakeRequest(1200, failSave.value);
    saved.value = { ...draft.value };
    saveFailed.value = false;
    notify('Preferencias guardadas');
  } catch {
    saveFailed.value = true; // el borrador queda intacto
  } finally {
    busy.value = false;
  }
}

function onSubmit() {
  if (busy.value) return;
  if (!draft.value.name.trim()) {
    nameError.value = 'Escribe un nombre para tu espacio';
    nameField.value?.focus();
    return;
  }
  nameError.value = undefined;
  void save();
}

function onDiscardClose(reason: string) {
  confirmDiscard.value = false;
  if (reason === 'confirm') {
    draft.value = { ...saved.value };
    nameError.value = undefined;
  }
}

async function requestPreview(next: boolean) {
  preview.value = next;
  previewPending.value = true;
  try {
    await fakeRequest(700, failPreview.value);
    previewError.value = false;
  } catch {
    preview.value = !next;
    previewError.value = true;
  } finally {
    previewPending.value = false;
  }
}
</script>

<template>
  <p>
    Estado: <Badge :tone="dirty ? 'attention' : 'positive'">{{ dirty ? 'Sin guardar' : 'Guardado' }}</Badge>
  </p>
  <Banner
    v-if="saveFailed"
    tone="error"
    announce="assertive"
    message="No se guardaron los cambios. Tu borrador sigue aquí."
    :action="{ label: 'Reintentar', run: save }"
    :restore-focus-to="() => saveButton?.$el"
  />
  <form novalidate @submit.prevent="onSubmit">
    <Block title="Contenido del resumen">
      <InputText ref="nameField" v-model="draft.name" label="Nombre del espacio" required
        hint="Aparece como título del resumen de cada viernes." :error="nameError" />
      <InputTextArea v-model="draft.note" label="Nota para el resumen" hint="Puedes escribir una idea por línea." />
      <InputSelect v-model="draft.day" label="Día de entrega" :options="DAYS" hint="El resumen llega a las 8:00.">
        <template #label-action>
          <Tooltip v-slot="{ triggerProps }" text="Se usa la zona horaria del espacio, no la de tu dispositivo.">
            <button v-bind="triggerProps" type="button" class="ds-help-button" aria-label="Ayuda sobre el día de entrega">?</button>
          </Tooltip>
        </template>
      </InputSelect>
      <RadioGroup v-model="draft.length" legend="Extensión del resumen">
        <RadioButton value="brief" label="Breve" />
        <RadioButton value="detailed" label="Detallada" />
      </RadioGroup>
      <CheckBox v-model="draft.includeDone" label="Incluir tareas terminadas" />
      <template #footer>
        <Button ref="saveButton" type="submit" emphasis="primary" :busy="busy">Guardar preferencias</Button>
        <Button :disabled="!dirty" @click="confirmDiscard = true">Descartar cambios</Button>
      </template>
    </Block>
  </form>
  <Block title="Fuera del formulario">
    <Switch label="Vista previa en vivo" :on="preview" :pending="previewPending" @request-change="requestPreview" />
    <Banner v-if="previewError" tone="warning" announce="polite"
      message="No se pudo cambiar la vista previa. Se mantiene el valor anterior." />
  </Block>
  <Block title="Simulación">
    <CheckBox v-model="failSave" label="Simular fallo al guardar" />
    <CheckBox v-model="failPreview" label="Simular fallo al cambiar la vista previa" />
  </Block>
  <Modal
    :open="confirmDiscard"
    title="¿Descartar los cambios?"
    cancel-label="Seguir editando"
    confirm-label="Descartar"
    confirm-emphasis="critical"
    :return-focus="() => nameField?.input"
    @request-close="onDiscardClose"
  >
    <p>Se recuperará la última versión guardada. La vista previa en vivo no cambia.</p>
  </Modal>
</template>
