import { useState } from 'react';
import { FormBox } from '../../components/FormBox';
import { FormField } from '../../components/FormField';
import { useAuth, type User } from '../auth/AuthContext';
import { checkUsername } from '../auth/validation';
import { checkBio, checkDisplayName } from './validation';

export function EditProfileForm({ user }: { user: User }) {
  const { updateProfile } = useAuth();
  const [displayName, setDisplayName] = useState(user.displayName);
  const [username, setUsername] = useState(user.username);
  const [bio, setBio] = useState(user.bio);
  const [errors, setErrors] = useState({ displayName: '', username: '', bio: '' });

  async function handleSubmit() {
    const found = {
      displayName: checkDisplayName(displayName),
      username: checkUsername(username),
      bio: checkBio(bio),
    };
    setErrors(found);
    if (found.displayName || found.username || found.bio) return;
    await updateProfile({ displayName, username, bio });
    return 'Profile saved';
  }

  return (
    <FormBox title="Edit profile" buttonText="Save" onSubmit={handleSubmit}>
      <FormField
        name="displayName"
        label="Name"
        value={displayName}
        onChange={setDisplayName}
        error={errors.displayName}
      />
      <FormField
        name="username"
        label="Username"
        autoComplete="username"
        value={username}
        // Usernames are saved in lower case, so show that while typing
        onChange={(value) => setUsername(value.trim().toLowerCase())}
        error={errors.username}
      />
      <FormField name="bio" label="Bio" multiline value={bio} onChange={setBio} error={errors.bio} />
    </FormBox>
  );
}
