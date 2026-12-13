import { fileURLToPath } from 'node:url';

export default {
  async redirects() {
    return [
      {source: '/fotos-fiesta', destination: 'https://docs.google.com/forms/d/e/1FAIpQLScQeHTOEVMGJD09gM8v3g-qve7dzYUPPJet_OSNa7LtW_28_Q/viewform', permanent: false},
      {source: '/album-fiesta', destination: 'https://drive.google.com/drive/folders/1vFreUsM_Mulv_v2xS3Nj3Q_s8vBOwAmZkCXZgNpCR3D4Ate9Qu9heZtE7FiVGL1FsEkjsCSX', permanent: false},
    ];
  },
  outputFileTracingRoot: fileURLToPath(new URL('.', import.meta.url)),
};
