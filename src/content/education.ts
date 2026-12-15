import { z } from "zod";

export const educationItemSchema = z.object({
  institution: z.string().min(1),
  credential: z.string().min(1),
  location: z.string().min(1),
  period: z.string().min(1),
  details: z.array(z.string().min(1)),
});

export const educationSchema = z.array(educationItemSchema).min(1);

export type EducationItem = z.infer<typeof educationItemSchema>;

export const education: EducationItem[] = educationSchema.parse([
  {
    institution: "Siksha 'O' Anusandhan University (ITER, SOA)",
    credential: "B.Tech, Electronics and Communication Engineering",
    location: "Bhubaneswar, India",
    period: "2016 – 2020",
    details: [
      "CGPA 8.8 / 10",
      "Logic Design, Communication Systems, Computer Organisation and Architecture, IoT and Embedded Systems, Robotics",
    ],
  },
  {
    institution: "The Coding School",
    credential: "Introduction to Quantum Computing with IBM Quantum",
    location: "Remote",
    period: "2020 – 2021",
    details: [
      "Powered by MIT: quantum computation, quantum algorithms and quantum hardware design",
      "Quantum circuit design, quantum search and quantum cryptography with IBM Qiskit on IBM Quantum Experience",
    ],
  },
]);
