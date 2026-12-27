import type { ExamQuestion } from "@/components/homework/ExamQuestionContent";
import { flatQuestions, outline, partLabel, sortedOptions } from "@/lib/homework";
import type { FullAssignment } from "@/types/assignment.type";

export type HomeworkQuestion = ExamQuestion & { _correctOptionId?: string };

/** All questions of a homework in order, the way students answer them. */
export function flattenQuestions(assignment: FullAssignment): HomeworkQuestion[] {
  return flatQuestions(outline(assignment)).map(({ no, question, group, part }) => {
    const options = sortedOptions(question);
    return {
      id: question.question_id,
      questionNo: no,
      text: question.question_text,
      options: options.map((option, index) => ({
        id: option.option_id,
        label: String.fromCharCode(65 + index),
        text: option.option_text,
      })),
      partNo: part.part_no,
      partTitle: partLabel(part),
      groupInstructions: group.instructions ?? undefined,
      groupAudioUrl: group.audio_url ?? undefined,
      groupImageUrl: group.image_url ?? undefined,
      explanation: question.explanation,
      _correctOptionId: options.find((option) => option.is_correct)?.option_id,
    };
  });
}
